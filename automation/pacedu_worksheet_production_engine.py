#!/usr/bin/env python3
"""Fail-closed compiler for complete, pre-authored PacEdu worksheet packs."""
import argparse, hashlib, json, re, sys
from pathlib import Path

LEVELS = ["ECE"] + [f"Class {n}" for n in range(1, 9)] + [f"Form {n}" for n in range(3, 8)]
PATHWAYS = ("gold", "copper", "bronze", "silver")
LANGUAGE_TERMS = ("english", "vosa vakaviti", "fiji hindi", "hindi", "urdu", "rotuman")
FALD = ("Language, Literacy and Communication", "Mathematical and Scientific Concepts",
        "Social and Emotional Development", "Physical Development", "Aesthetic Development",
        "Spiritual and Moral Development")
BATCHES = {"A": (1, 50), "B": (51, 100), "C": (101, 115)}

def need_text(obj, key, where):
    value = obj.get(key) if isinstance(obj, dict) else None
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"{where}.{key} must be non-empty text")
    return value.strip()

def need_list(obj, key, where):
    value = obj.get(key) if isinstance(obj, dict) else None
    if not isinstance(value, list) or not value or any(not isinstance(x, str) or not x.strip() for x in value):
        raise ValueError(f"{where}.{key} must be a non-empty list of strings")
    return value

def slug(value):
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")

def validate(data, filename):
    if not isinstance(data, dict) or data.get("schemaVersion") != 1 or data.get("countryCode") != "FJ":
        raise ValueError(f"{filename}: schemaVersion 1 and countryCode FJ are required")
    level, subject = need_text(data, "level", filename), need_text(data, "subject", filename)
    if level not in LEVELS:
        raise ValueError(f"{filename}: unsupported level {level}")
    if any(term in subject.lower() for term in LANGUAGE_TERMS):
        raise ValueError(f"{filename}: language worksheet production is paused")
    app, src, ind = data.get("applicability"), data.get("curriculum"), data.get("indicator")
    if not isinstance(app, dict) or app.get("status") != "verified" or app.get("schoolOfferingStatus") != "confirmed":
        raise ValueError(f"{filename}: verified current applicability and confirmed school offering are required")
    for key in ("evidenceTitle", "evidenceUrl", "schoolOfferingEvidence"):
        need_text(app, key, filename + ".applicability")
    if not app["evidenceUrl"].startswith("https://"):
        raise ValueError(f"{filename}: applicability evidence URL must be HTTPS")
    if not isinstance(src, dict):
        raise ValueError(f"{filename}: curriculum source metadata required")
    for key in ("frameworkName", "frameworkVersion", "officialSourceTitle", "officialSourceEdition",
                "issuingAuthority", "officialSourceUrl", "sourceVerifiedAt"):
        need_text(src, key, filename + ".curriculum")
    if not src["officialSourceUrl"].startswith("https://"):
        raise ValueError(f"{filename}: official source URL must be HTTPS")
    if not isinstance(ind, dict) or ind.get("verificationStatus") not in ("verified", "suggested"):
        raise ValueError(f"{filename}: indicator verificationStatus must be verified or suggested")
    for key in ("trackingId", "strand", "sourcePage"):
        need_text(ind, key, filename + ".indicator")
    if ind["verificationStatus"] == "verified":
        need_text(ind, "outcomeText", filename + ".indicator")
    else:
        need_text(ind, "suggestedText", filename + ".indicator")
    if ind.get("officialCode") is not None and not isinstance(ind.get("officialCode"), str):
        raise ValueError(f"{filename}: officialCode must be text or null")
    days = data.get("days")
    if not isinstance(days, list) or len(days) != 115:
        raise ValueError(f"{filename}: exactly 115 fully authored day records required")
    seen, fingerprints = set(), set()
    for d in days:
        if not isinstance(d, dict):
            raise ValueError(f"{filename}: every day must be an object")
        n = d.get("day")
        if not isinstance(n, int) or isinstance(n, bool) or n not in range(1, 116) or n in seen:
            raise ValueError(f"{filename}: day numbers must be unique integers 1..115")
        seen.add(n)
        for key in ("topic", "objective", "preparation", "learnerInstructions", "evidenceOfLearning",
                    "assessmentMethod", "accessibility", "safety", "followUp"):
            need_text(d, key, f"{filename}.day{n}")
        need_list(d, "materials", f"{filename}.day{n}")
        need_list(d, "teacherSteps", f"{filename}.day{n}")
        if d.get("term") not in (1, 2, 3) or not isinstance(d.get("week"), int):
            raise ValueError(f"{filename}: day {n} has invalid term/week")
        expected_term = 1 if n <= 45 else 2 if n <= 90 else 3
        expected_week = ((n - 1) % 45) // 5 + 1 if n <= 90 else ((n - 91) // 5) + 1
        if d["term"] != expected_term or d["week"] != expected_week:
            raise ValueError(f"{filename}: day {n} must map to Term {expected_term}, Week {expected_week}")
        expected_purpose = "baseline-observation" if level == "ECE" and n == 1 else "baseline-assessment" if n == 1 else "daily-learning"
        if d.get("dayPurpose") != expected_purpose:
            raise ValueError(f"{filename}: day {n} dayPurpose must be {expected_purpose}")
        if (d["term"] in (1, 2) and d["week"] > 9) or (d["term"] == 3 and d["week"] > 5):
            raise ValueError(f"{filename}: day {n} is outside the 9/9/5 term-week structure")
        if d.get("date") and not re.fullmatch(r"\d{4}-\d{2}-\d{2}", str(d["date"])):
            raise ValueError(f"{filename}: day {n} date must be YYYY-MM-DD or omitted")
        if level == "ECE":
            need_text(d, "playInvitation", f"{filename}.day{n}")
            need_list(d, "faldAreas", f"{filename}.day{n}")
            if any(x not in FALD for x in d["faldAreas"]):
                raise ValueError(f"{filename}: day {n} contains invalid FALD area")
            need_list(d, "observationPrompts", f"{filename}.day{n}")
            need_text(d, "workSampleEvidence", f"{filename}.day{n}")
            if "pathways" in d:
                raise ValueError(f"{filename}: ECE cannot use ranked pathway variants")
        else:
            variants = d.get("pathways")
            if not isinstance(variants, dict) or set(variants) != set(PATHWAYS):
                raise ValueError(f"{filename}: day {n} needs copper/bronze/silver/gold separate variants")
            for p in PATHWAYS:
                for key in ("learnerTitle", "instructions", "responseSpace"):
                    need_text(variants[p], key, f"{filename}.day{n}.{p}")
                need_list(variants[p], "tasks", f"{filename}.day{n}.{p}")
            ans = d.get("answerGuide")
            need_text(ans, "commonMisconceptions", f"{filename}.day{n}.answerGuide")
            by_pathway = ans.get("byPathway") if isinstance(ans, dict) else None
            if not isinstance(by_pathway, dict) or set(by_pathway) != set(PATHWAYS):
                raise ValueError(f"{filename}: day {n} needs a separate answer key for each pathway")
            for p in PATHWAYS:
                need_text(by_pathway[p], "expectedResponses", f"{filename}.day{n}.answerGuide.{p}")
                need_text(by_pathway[p], "criteria", f"{filename}.day{n}.answerGuide.{p}")
        fp = hashlib.sha256((d["topic"] + "|" + d["objective"] + "|" + d["learnerInstructions"]).lower().encode()).hexdigest()
        if fp in fingerprints:
            raise ValueError(f"{filename}: repeated daily content detected at day {n}")
        fingerprints.add(fp)
    if seen != set(range(1, 116)):
        raise ValueError(f"{filename}: missing day numbers")
    return level, subject

def alignment(data):
    c, i, a = data["curriculum"], data["indicator"], data["applicability"]
    return ["## CURRICULUM ALIGNMENT", f"- Country: Fiji ({data['countryCode']})",
      f"- Level: {data['level']}", f"- Subject: {data['subject']}", f"- Strand/domain: {i['strand']}",
      f"- Official outcome: {i.get('outcomeText') if i['verificationStatus'] == 'verified' else 'NOT_LOCATED — pending official indicator verification'}",
      f"- Official code: {i.get('officialCode') or 'NOT_PUBLISHED / NOT_FOUND'}",
      f"- PacEdu suggested indicator: {('PACEDU_SUGGESTED — NOT OFFICIAL: ' + i['suggestedText']) if i['verificationStatus'] == 'suggested' else 'Not used'}",
      f"- Source: {c['officialSourceTitle']} ({c['officialSourceEdition']})",
      f"- Issuing authority: {c['issuingAuthority']}", f"- Page/section: {i['sourcePage']}",
      f"- Source URL: {c['officialSourceUrl']}",
      f"- Source status: {'SOURCE_VERIFIED (input assertion; independent audit still required)' if i['verificationStatus'] == 'verified' else 'PENDING_OFFICIAL_INDICATOR_VERIFICATION'}",
      f"- Indicator tracking ID: {i['trackingId']}", f"- Applicability evidence: {a['evidenceTitle']} — {a['evidenceUrl']}",
      f"- School offering evidence: {a['schoolOfferingEvidence']}", ""]

def write(path, lines):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(lines).rstrip() + "\n", encoding="utf-8")

def learner_file(data, d, pathway):
    v = d["pathways"][pathway]
    return [f"# {data['subject']} — {data['level']} — Day {d['day']}", "",
      "**Learner name:** ____________________  **Date:** " + (d.get("date") or "PENDING_SCHOOL_CALENDAR"),
      f"**Term:** {d['term']}  **Week:** {d['week']}  **Day:** {d['day']}  **Purpose:** {d['dayPurpose']}",
      f"**Tracking ID:** {data['level'].replace(' ', '')}-{slug(data['subject'])}-D{d['day']:03d}-{pathway.upper()}",
      "**Internal task-support alternative only; not a grade, rank, selection or fixed learner label.**", ""] + alignment(data) + [
      "## Learning objective", d["objective"], "", "## Instructions", v["instructions"], "",
      "## Tasks", *[f"{i}. {task}" for i, task in enumerate(v["tasks"], 1)], "",
      "## Response space", v["responseSpace"], "", "## Evidence of learning", d["evidenceOfLearning"], "",
      "## Time", f"PACEDU_SUGGESTED_TIME: {d.get('suggestedTime') or 'Teacher to set; no official duration supplied.'}",
      "", "**Accessibility:** " + d["accessibility"], "**Safety:** " + d["safety"],
      "**Review/release:** PENDING_TEACHER_REVIEW; NOT_FOR_RELEASE."]

def ece_file(data, d):
    return [f"# ECE Play and Observation Record — Day {d['day']}", "",
      "**Child name/code:** ____________________  **Date:** " + (d.get("date") or "PENDING_SCHOOL_CALENDAR"),
      f"**Learning focus:** {d['topic']}  **Purpose:** {d['dayPurpose']}", "**Play-based observation only; no formal test or ranked pathway.**", ""] + alignment(data) + [
      "## Play invitation", d["playInvitation"], "", "## Materials", *[f"- {x}" for x in d["materials"]],
      "", "## Preparation", d["preparation"], "", "## Educator sequence",
      *[f"{i}. {x}" for i, x in enumerate(d["teacherSteps"], 1)], "", "## FALD areas",
      *[f"- {x}" for x in d["faldAreas"]], "", "## Observation prompts",
      *[f"- {x}" for x in d["observationPrompts"]], "", "## Work sample/evidence", d["workSampleEvidence"],
      "", "## Accessibility and safety", d["accessibility"], d["safety"], "",
      "**Educator follow-up:** " + d["followUp"], "**Status:** PENDING_SPECIALIST_REVIEW; NOT_FOR_RELEASE."]

def teacher_guide(data, d):
    lines = [f"# TEACHER-ONLY GUIDE — {data['level']} — {data['subject']} — Day {d['day']}", "",
      "**Confidential teacher material; do not include in learner files.**", "",
      f"**Topic:** {d['topic']}", f"**Objective:** {d['objective']}", "", "## Materials",
      *[f"- {x}" for x in d["materials"]], "", "## Preparation", d["preparation"], "",
      "## Teaching sequence", *[f"{i}. {x}" for i, x in enumerate(d["teacherSteps"], 1)], "",
      "## Learner instructions", d["learnerInstructions"], "", "## Assessment/evidence",
      d["assessmentMethod"], d["evidenceOfLearning"], "", "## Accessibility", d["accessibility"],
      "", "## Safety", d["safety"], "", "## Continuity/follow-up", d["followUp"], "",
      "## Suggested timing", f"PACEDU_SUGGESTED_TIME: {d.get('suggestedTime') or 'Teacher to set; no official duration supplied.'}", ""]
    if data["level"] == "ECE":
        lines += ["## Play invitation", d["playInvitation"], "",
          "## Observation prompts", *[f"- {x}" for x in d["observationPrompts"]],
          "", "## Work sample", d["workSampleEvidence"], "No formal testing or ranked pathways."]
    else:
        a = d["answerGuide"]
        lines += ["## Answer key and marking guide"]
        for p in PATHWAYS:
            lines += [f"### {p.title()} task-support version",
              "**Expected responses:** " + a["byPathway"][p]["expectedResponses"],
              "**Criteria:** " + a["byPathway"][p]["criteria"], ""]
        lines += ["**Common misconceptions:** " + a["commonMisconceptions"],
          "", "Four variants are private flexible task supports only; never grades, rankings or selection."]
    return lines + ["", "## Curriculum traceability"] + alignment(data) + [
      "**Teacher review:** PENDING_TEACHER_REVIEW. **Release:** NOT_FOR_RELEASE."]

def compile_mapping(data, batch, outdir, filename):
    level, subject = validate(data, filename)
    root = outdir / slug(level) / slug(subject)
    days = [d for d in data["days"] if BATCHES[batch][0] <= d["day"] <= BATCHES[batch][1]]
    generated, rows = [], []
    for d in days:
        folder = root / f"day-{d['day']:03d}"
        if level == "ECE":
            p = folder / f"{slug(level)}-{slug(subject)}-day-{d['day']:03d}-play-observation.md"
            write(p, ece_file(data, d)); generated.append(str(p))
        else:
            for pathway in PATHWAYS:
                p = folder / f"{slug(level)}-{slug(subject)}-day-{d['day']:03d}-{pathway}.md"
                write(p, learner_file(data, d, pathway)); generated.append(str(p))
        guide = folder / f"{slug(level)}-{slug(subject)}-day-{d['day']:03d}-teacher-only-guide.md"
        write(guide, teacher_guide(data, d)); generated.append(str(guide))
        rows.append(f"| {d['day']} | {data['indicator']['trackingId']} | {d['evidenceOfLearning'].replace('|', '/')} | PENDING_TEACHER_REVIEW | NOT_FOR_RELEASE |")
    register = root / f"indicator-register-batch-{batch}.md"
    write(register, ["# Indicator register — " + level + " — " + subject, "",
      "**Status:** " + ("SOURCE_VERIFIED input assertion; independent audit and teacher review pending." if data["indicator"]["verificationStatus"] == "verified" else "PENDING_OFFICIAL_INDICATOR_VERIFICATION; PacEdu suggestion is not official."), ""] +
      alignment(data) + ["| Day | Tracking ID | Evidence | Teacher review | Release |",
      "|---:|---|---|---|---|"] + rows)
    manifest = root / f"batch-{batch}-subject-box-manifest.json"
    manifest.parent.mkdir(parents=True, exist_ok=True)
    manifest.write_text(json.dumps({"batch": batch, "level": level, "subject": subject,
      "status": "STAGED_NOT_INSERTED", "releaseStatus": "NOT_FOR_RELEASE",
      "generatedFiles": generated, "indicatorRegister": str(register), "subjectBoxInsertion": "NOT_ATTEMPTED",
      "requiredBeforeInsertion": ["independent source/applicability audit", "school offering confirmation",
        "teacher/specialist review", "answer/content verification", "accessibility/safety checks",
        "subject-box route test", "explicit release approval"]}, indent=2) + "\n", encoding="utf-8")
    return {"level": level, "subject": subject, "days": len(days),
      "learnerFiles": len(days) * (1 if level == "ECE" else 4), "teacherGuides": len(days),
      "generatedFiles": len(generated) + 2, "register": str(register), "manifest": str(manifest)}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--batch", choices=sorted(BATCHES), default="A")
    parser.add_argument("--input-dir", default="automation/curriculum-outcomes")
    parser.add_argument("--output-dir", default="pacedu-worksheet-output")
    args = parser.parse_args()
    out = Path(args.output_dir); out.mkdir(parents=True, exist_ok=True)
    report = {"batch": args.batch, "dayRange": list(BATCHES[args.batch]), "status": "BLOCKED",
      "mappingsFound": 0, "mappingResults": [], "blockedMappings": [], "coveredLevels": [], "missingLevels": LEVELS.copy(),
      "totals": {"learnerFiles": 0, "teacherGuides": 0, "generatedFiles": 0},
      "releaseStatus": "NOT_FOR_RELEASE"}
    inputs = sorted(Path(args.input_dir).glob("*.json"))
    report["mappingsFound"] = len(inputs)
    seen_mappings = set()
    for path in inputs:
        try:
            candidate = json.loads(path.read_text(encoding="utf-8"))
            mapping_key = (candidate.get("level"), candidate.get("subject"))
            if mapping_key in seen_mappings:
                raise ValueError("Duplicate level-subject mapping file detected; consolidate to one authoritative input.")
            seen_mappings.add(mapping_key)
            result = compile_mapping(candidate, args.batch, out, path.name)
            report["mappingResults"].append(result)
            for key in report["totals"]:
                report["totals"][key] += result[key]
        except Exception as exc:
            report["blockedMappings"].append({"mapping": path.name, "reason": str(exc)})
    if not inputs:
        report["blockedMappings"].append({"mapping": args.input_dir, "reason": "No authored verified mapping JSON files found."})
    report["coveredLevels"] = sorted({item["level"] for item in report["mappingResults"]})
    report["missingLevels"] = [level for level in LEVELS if level not in report["coveredLevels"]]
    report["status"] = ("BATCH_COMPILED_STAGED_NOT_RELEASED" if report["mappingResults"] and not report["blockedMappings"]
      else "PARTIAL_BATCH_COMPILED_STAGED_NOT_RELEASED" if report["mappingResults"] else "BLOCKED_NO_COMPLETE_PACKS")
    (out / f"batch-{args.batch}-run-report.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    lines = [f"# PacEdu complete worksheet engine — Batch {args.batch}", "",
      f"**Result:** {report['status']}", f"**Days:** {BATCHES[args.batch][0]}–{BATCHES[args.batch][1]}",
      f"**Mappings:** {report['mappingsFound']}", f"**Learner files:** {report['totals']['learnerFiles']}",
      f"**Teacher guides:** {report['totals']['teacherGuides']}", f"**Generated files:** {report['totals']['generatedFiles']}",
      f"**Levels represented:** {len(report['coveredLevels'])}/14",
      f"**Levels still missing:** {', '.join(report['missingLevels']) or 'none'}",
      "**Release:** NOT_FOR_RELEASE", "", "## Compiled mappings"]
    lines += [f"- {x['level']} / {x['subject']}: {x['learnerFiles']} learner files, {x['teacherGuides']} guides"
      for x in report["mappingResults"]] or ["- None"]
    lines += ["", "## Blockers"] + [f"- {x['mapping']}: {x['reason']}" for x in report["blockedMappings"]] + [
      "", "## Safety controls", "- No day or batch is marked complete by compilation alone.",
      "- No subject-box insertion, learner-data write, deployment, merge, APK operation or protected voice/navigation change occurs."]
    (out / f"batch-{args.batch}-run-report.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(json.dumps({"status": report["status"], "mappings": len(report["mappingResults"]),
      "learnerFiles": report["totals"]["learnerFiles"], "teacherGuides": report["totals"]["teacherGuides"],
      "blocked": len(report["blockedMappings"])}))
    return 0 if report["mappingResults"] else 2

if __name__ == "__main__":
    sys.exit(main())

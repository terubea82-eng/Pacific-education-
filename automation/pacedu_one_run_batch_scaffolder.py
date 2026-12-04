#!/usr/bin/env python3
"""Single-invocation, fail-closed PacEdu batch scaffold runner.

Wraps the existing verified-outcome curriculum generator. It creates lesson-plan
scaffolds only; it does NOT author complete learner worksheets, teacher answer keys,
ECE play-observation packs, or approve/release content.
"""
import argparse
import importlib.util
import json
import re
import sys
from pathlib import Path

LEVELS = ["ECE"] + [f"Class {n}" for n in range(1, 9)] + [f"Form {n}" for n in range(3, 8)]
LANGUAGE_TERMS = ("english", "vosa vakaviti", "fiji hindi", "hindi", "urdu", "rotuman", "rotuman language")

def batch_weeks(batch):
    if batch == "A":
        return [(1, n) for n in range(1, 10)] + [(2, 1)]
    if batch == "B":
        return [(2, n) for n in range(2, 10)] + [(3, 1), (3, 2)]
    return [(3, n) for n in range(3, 6)]

def slug(value):
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")

def load_generator(repo_root):
    path = repo_root / "automation" / "curriculum_pack_generator.py"
    spec = importlib.util.spec_from_file_location("pacedu_curriculum_pack_generator", path)
    if not spec or not spec.loader:
        raise RuntimeError("Cannot load automation/curriculum_pack_generator.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--batch", choices=["A", "B", "C"], default="A")
    parser.add_argument("--input-dir", default="automation/curriculum-outcomes")
    parser.add_argument("--output-dir", default="pacedu-one-run-output")
    args = parser.parse_args()
    root = Path.cwd()
    input_dir = root / args.input_dir
    output_dir = root / args.output_dir
    output_dir.mkdir(parents=True, exist_ok=True)
    weeks = batch_weeks(args.batch)
    report = {
        "batch": args.batch,
        "batchDays": {"A": 50, "B": 50, "C": 15}[args.batch],
        "status": "BLOCKED",
        "scopeLevels": LEVELS,
        "targetWeeks": [{"term": t, "week": w} for t, w in weeks],
        "inputFiles": [],
        "generatedScaffolds": [],
        "blockedMappings": [],
        "missingLevels": LEVELS.copy(),
        "limitations": [
            "This runner creates draft lesson-plan scaffolds from verified outcome inputs; it does not create complete standalone learner worksheets.",
            "It does not create teacher answer keys, ECE play-observation packs, subject-box insertion, or release approvals.",
            "Language worksheets are intentionally excluded while the language production hold remains active.",
            "A successful scaffold run is not proof of curriculum accuracy or school subject applicability; those require independent evidence and review."
        ]
    }
    inputs = sorted(input_dir.glob("*.json")) if input_dir.exists() else []
    report["inputFiles"] = [p.name for p in inputs]
    if not inputs:
        report["blockedMappings"].append({
            "mapping": str(input_dir),
            "reason": "No verified curriculum outcome JSON inputs were found. Add one complete input per confirmed level-subject mapping; do not use example placeholders."
        })
    else:
        generator = load_generator(root)
        covered_levels = set()
        for source_path in inputs:
            try:
                data = json.loads(source_path.read_text(encoding="utf-8"))
                generator.validate_source(data)
                if str(data.get("countryCode", "")).upper() != "FJ":
                    raise ValueError("This run is Fiji-only; countryCode must be FJ.")
                if not data.get("officialSourceTitle") or not data.get("officialSourceEdition") or not data.get("issuingAuthority"):
                    raise ValueError("Add officialSourceTitle, officialSourceEdition and issuingAuthority; URL alone is insufficient.")
                if not isinstance(data.get("subjects"), list) or not data["subjects"]:
                    raise ValueError("No subject mappings supplied.")
                filtered = dict(data)
                filtered["subjects"] = []
                for subject in data["subjects"]:
                    level = str(subject.get("classLevel", "")).strip()
                    name = str(subject.get("subjectName", "")).strip()
                    if level not in LEVELS:
                        raise ValueError(f"Unsupported level label: {level!r}")
                    if any(term in name.lower() for term in LANGUAGE_TERMS):
                        report["blockedMappings"].append({"mapping": source_path.name, "level": level, "subject": name, "reason": "Language production is on hold; excluded from this run."})
                        continue
                    if level == "ECE":
                        report["blockedMappings"].append({"mapping": source_path.name, "level": level, "subject": name, "reason": "The existing generator is not ECE play/observation-specific; ECE requires its dedicated play-based pack generator."})
                        continue
                    if subject.get("applicabilityStatus") != "verified":
                        raise ValueError(f"{level} / {name}: applicabilityStatus must be verified.")
                    if subject.get("schoolOfferingStatus") != "confirmed":
                        raise ValueError(f"{level} / {name}: schoolOfferingStatus must be confirmed.")
                    by_week = {}
                    for outcome in subject.get("outcomes", []):
                        term, week = outcome.get("term"), outcome.get("week")
                        if not isinstance(term, int) or not isinstance(week, int):
                            raise ValueError(f"{level} / {name}: every outcome needs integer term and week.")
                        key = (term, week)
                        if key in by_week:
                            raise ValueError(f"{level} / {name}: multiple outcomes supplied for {key}; this scaffold runner requires one mapped outcome per teaching week.")
                        by_week[key] = outcome
                    missing = [key for key in weeks if key not in by_week]
                    if missing:
                        raise ValueError(f"{level} / {name}: missing outcome mapping for batch weeks {missing}.")
                    selected = dict(subject)
                    selected["outcomes"] = [by_week[key] for key in weeks]
                    filtered["subjects"].append(selected)
                    covered_levels.add(level)
                if filtered["subjects"]:
                    result = generator.generate(filtered)
                    target = output_dir / f"{slug(source_path.stem)}-batch-{args.batch}-lesson-scaffolds.json"
                    target.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
                    report["generatedScaffolds"].append({
                        "input": source_path.name,
                        "output": str(target.relative_to(root)),
                        "levelSubjects": [{"level": s["classLevel"], "subject": s["subjectName"]} for s in filtered["subjects"]],
                        "lessonDraftCount": sum(len(o["lessonDrafts"]) for s in result["subjects"] for o in s["outcomes"])
                    })
            except Exception as error:
                report["blockedMappings"].append({"mapping": source_path.name, "reason": str(error)})
        report["missingLevels"] = [level for level in LEVELS if level not in covered_levels]
    if report["generatedScaffolds"] and not report["blockedMappings"] and not report["missingLevels"]:
        report["status"] = "SCAFFOLDS_GENERATED_NOT_WORKSHEETS"
    elif report["generatedScaffolds"]:
        report["status"] = "PARTIAL_SCAFFOLDS_BATCH_INCOMPLETE"
    else:
        report["status"] = "BLOCKED_NO_COMPLETE_SCAFFOLDS"
    json_path = output_dir / f"batch-{args.batch}-run-report.json"
    json_path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    md = [
        f"# PacEdu Batch {args.batch} one-run report",
        "",
        f"**Status:** {report['status']}",
        f"**Target:** {report['batchDays']} teaching days",
        f"**Input files found:** {len(inputs)}",
        f"**Scaffold outputs created:** {len(report['generatedScaffolds'])}",
        f"**Missing levels:** {', '.join(report['missingLevels']) or 'none'}",
        "",
        "## Important limitation",
        *[f"- {item}" for item in report["limitations"]],
        "",
        "## Generated scaffold outputs",
    ]
    md.extend([f"- {item['output']} — {item['lessonDraftCount']} lesson-plan scaffolds" for item in report["generatedScaffolds"]] or ["- None"])
    md += ["", "## Blockers"]
    md.extend([f"- {item.get('mapping', 'mapping')} {item.get('level', '')} {item.get('subject', '')}: {item['reason']}" for item in report["blockedMappings"]] or ["- None"])
    md += ["", "## Batch gate", "This run never marks a worksheet day or batch complete. Complete learner worksheets, separate teacher guides, indicator traceability, accessibility/safety checks, specialist review and subject-box verification remain mandatory."]
    md_path = output_dir / f"batch-{args.batch}-run-report.md"
    md_path.write_text("\n".join(md) + "\n", encoding="utf-8")
    print(json.dumps({"status": report["status"], "report": str(md_path), "outputs": len(report["generatedScaffolds"]), "missingLevels": report["missingLevels"]}))
    return 0

if __name__ == "__main__":
    sys.exit(main())

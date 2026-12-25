/* =========================================
   PACIFIC EDUCATION — ASSESSMENTS
   VERSION 1.2.2
   Protected assessment engine

   Day 30 Alphabet Checkpoint
   Day 60 Phonics Checkpoint — 80% pass

   SECURITY:
   Assessment results must pass through
   PacificEducationCore before progression
   is unlocked.

   localStorage is used only as a
   compatibility cache for the existing
   prototype UI. It is NOT the protected
   source of truth.
========================================= */

(function (window) {

    "use strict";


    /* =========================================
       CONFIGURATION
    ========================================= */

    const VERSION = "1.2.3";

    const PASS_MARK = 80;

    const ANSWER_LABELS = Object.freeze([
        "A",
        "B",
        "C",
        "D"
    ]);

    const RESULTS_KEY =
        "pacificEducationAssessmentResults";

    function getSelectedClassId() {
        const roster = window.PacificEducationTeacherClassRosterContext;
        if (roster && typeof roster.getClassId === "function") {
            const id = roster.getClassId();
            return id ? String(id).trim() : null;
        }
        return null;
    }


    /* =========================================
       ASSESSMENT DATA
    ========================================= */

    const assessmentData = Object.freeze({

        alphabet: Object.freeze({

            title:
                "Alphabet Assessment",

            day:
                30,

            questions:
                Object.freeze([

                    Object.freeze({
                        question:
                            "Which letter is this? A",

                        options:
                            Object.freeze([
                                "A",
                                "B",
                                "C",
                                "D"
                            ]),

                        answer:
                            "A"
                    }),

                    Object.freeze({
                        question:
                            "Which letter comes after B?",

                        options:
                            Object.freeze([
                                "A",
                                "B",
                                "C",
                                "D"
                            ]),

                        answer:
                            "C"
                    }),

                    Object.freeze({
                        question:
                            "Which word begins with A?",

                        options:
                            Object.freeze([
                                "Apple",
                                "Ball",
                                "Cat",
                                "Dog"
                            ]),

                        answer:
                            "Apple"
                    })

                ])

        }),


        phonics: Object.freeze({

            title:
                "Phonics Assessment",

            day:
                60,

            questions:
                Object.freeze([

                    Object.freeze({
                        question:
                            "Which word begins with the /b/ sound?",

                        options:
                            Object.freeze([
                                "Ball",
                                "Cat",
                                "Sun",
                                "Map"
                            ]),

                        answer:
                            "Ball"
                    }),

                    Object.freeze({
                        question:
                            "Which word begins with the /m/ sound?",

                        options:
                            Object.freeze([
                                "Map",
                                "Dog",
                                "Fish",
                                "Ball"
                            ]),

                        answer:
                            "Map"
                    }),

                    Object.freeze({
                        question:
                            "What word do these sounds make? /c/ /a/ /t/",

                        options:
                            Object.freeze([
                                "Cat",
                                "Dog",
                                "Sun",
                                "Map"
                            ]),

                        answer:
                            "Cat"
                    })

                ])

        })

    });


    /* =========================================
       CORE ACCESS
    ========================================= */

    function getCore() {

        return (
            window.PacificEducationCore ||
            null
        );

    }


    /* =========================================
       AUTHORIZATION
    ========================================= */

    function isAuthorized() {

        const core =
            getCore();

        return !!(

            core &&

            core.identity &&

            typeof core.identity.isAuthorized ===
                "function" &&

            core.identity.isAuthorized()

        );

    }


    /* =========================================
       HTML SAFETY
    ========================================= */

    function escapeHTML(value) {

        return String(value)

            .replace(
                /&/g,
                "&amp;"
            )

            .replace(
                /</g,
                "&lt;"
            )

            .replace(
                />/g,
                "&gt;"
            )

            .replace(
                /"/g,
                "&quot;"
            )

            .replace(
                /'/g,
                "&#039;"
            );

    }


    /* =========================================
       CURRENT DAY
    ========================================= */

    function getCurrentDay() {

        const core =
            getCore();


        /*
         * Protected Core state is preferred.
         */

        if (

            core &&

            typeof core.getState ===
                "function"

        ) {

            const state =
                core.getState();

            const coreDay =
                Number(

                    state &&

                    state.lesson &&

                    state.lesson.day

                );


            if (

                Number.isInteger(coreDay) &&

                coreDay >= 1 &&

                coreDay <= 365

            ) {

                return coreDay;

            }

        }


        /*
         * Compatibility fallback only.
         */

        let storedDay =
            1;

        try {

            storedDay =
                Number.parseInt(

                    window.localStorage.getItem(
                        "currentDayNumber"
                    ) || "1",

                    10

                );

        } catch (error) {

            storedDay =
                1;

        }


        if (

            !Number.isInteger(storedDay) ||

            storedDay < 1 ||

            storedDay > 365

        ) {

            storedDay =
                1;

        }


        return storedDay;

    }


    /* =========================================
       PROTECTED PROGRESSION
    ========================================= */

    function setProgressionDay(
        day,
        status
    ) {

        if (!isAuthorized()) {

            return false;

        }


        const safeDay =
            Number(day);


        if (

            !Number.isInteger(safeDay) ||

            safeDay < 1 ||

            safeDay > 365

        ) {

            return false;

        }


        const core =
            getCore();

        let updated =
            false;


        /*
         * Preferred Core API.
         */

        if (

            core &&

            typeof core.setLesson ===
                "function"

        ) {

            const result =
                core.setLesson({

                    day:
                        safeDay,

                    status:
                        status ||
                        "in_progress"

                });


            updated =
                result !== false;

        }


        /*
         * Compatibility support for a future
         * Core lesson.set() implementation.
         */

        else if (

            core &&

            core.lesson &&

            typeof core.lesson.set ===
                "function"

        ) {

            const result =
                core.lesson.set({

                    day:
                        safeDay,

                    status:
                        status ||
                        "in_progress"

                });


            updated =
                result !== false;

        }


        if (!updated) {

            return false;

        }


        /*
         * Compatibility cache only.
         */

        try {

            window.localStorage.setItem(

                "currentDayNumber",

                String(safeDay)

            );

            window.localStorage.setItem(

                "currentDay",

                "Day " +
                safeDay

            );

        } catch (error) {

            console.warn(
                "Assessment progression compatibility cache could not be updated."
            );

        }


        return true;

    }


    /* =========================================
       DISPLAY HELPER
    ========================================= */

    function show(html) {

        /*
         * Assessment messages belong in the assessment
         * dashboard. Do not replace the Daily Lesson DOM.
         * This keeps the lesson, Prototype Access and
         * Complete Lesson action available after a
         * protected assessment attempt.
         */

        const container =
            document.getElementById(
                "assessmentDashboard"
            );

        if (container) {

            container.innerHTML =
                html || "";

            return true;
        }

        console.error(
            "Pacific Education assessment connection error: assessmentDashboard is unavailable."
        );

        return false;
    }


    /* =========================================
       PROTECTED BLOCK MESSAGE
    ========================================= */

    function block(message) {

        show(

            '<div class="activity">' +

                '<h2>🔒 Assessment Protected</h2>' +

                '<p>' +

                    escapeHTML(message) +

                '</p>' +

            '</div>'

        );


        return false;

    }


    /* =========================================
       CHECK ASSESSMENT ACCESS
    ========================================= */

    function canStartAssessment(type) {

        const assessment =
            assessmentData[type];


        if (!assessment) {

            return false;

        }

        // Never replace a learner's live assessment session with a second start.
        // The save lock belongs to window.currentAssessment, not the frozen
        // assessment definition above.
        if (window.currentAssessment) {
            return block(
                "An assessment is already in progress. Complete or retry that assessment before starting another."
            );
        }


        if (!isAuthorized()) {

            return block(

                "An authorised learner session is required before an assessment can start."

            );

        }


        const currentDay =
            getCurrentDay();


        if (

            currentDay !==
            assessment.day

        ) {

            return block(

                escapeHTML(assessment.title) +

                " is authorised for Day " +

                assessment.day +

                ". The learner is currently on Day " +

                currentDay +

                ". Continue the daily learning programme first."

            );

        }


        return true;

    }


    /* =========================================
       ASSESSMENT BUTTON STATE
    ========================================= */

    function refreshAssessmentButtons() {

        if (typeof document === "undefined") {
            return false;
        }

        const currentDay = getCurrentDay();

        const alphabetButton = document.querySelector(
            'button[onclick="startAlphabetAssessment()"]'
        );

        const phonicsButton = document.querySelector(
            'button[onclick="startPhonicsAssessment()"]'
        );

        /* Keep buttons clickable. canStartAssessment() remains the protected gate. */
        if (alphabetButton) {
            const eligible = currentDay === 30;
            alphabetButton.disabled = false;
            alphabetButton.setAttribute("aria-disabled", "false");
            alphabetButton.title = eligible
                ? "Start the Day 30 Alphabet checkpoint."
                : "Assessment information: the protected Alphabet checkpoint starts on Day 30.";
        }

        if (phonicsButton) {
            const eligible = currentDay === 60;
            phonicsButton.disabled = false;
            phonicsButton.setAttribute("aria-disabled", "false");
            phonicsButton.title = eligible
                ? "Start the Day 60 Phonics checkpoint."
                : "Assessment information: the protected Phonics checkpoint starts on Day 60.";
        }

        return true;
    }


    /* =========================================
       START ASSESSMENT
    ========================================= */

    function startAssessment(type) {

        const assessment =
            assessmentData[type];


        if (

            !assessment ||

            !canStartAssessment(type)

        ) {

            return false;

        }


        if (!window.crypto || typeof window.crypto.randomUUID !== "function") {
            return block("Secure assessment identity is unavailable. No assessment was started.");
        }

        const assessmentSessionId = "assessment-" + type + "-day-" + assessment.day + "-" + window.crypto.randomUUID();

        window.currentAssessment = {

            assessmentId:
                assessmentSessionId,

            type:
                type,

            questions:
                assessment.questions.map(

                    function (question) {

                        return {

                            question:
                                question.question,

                            options:
                                question.options.slice(),

                            answer:
                                question.answer

                        };

                    }

                ),

            currentQuestion:
                0,

            score:
                0,

            startedAt:
                new Date().toISOString()

        };


        showAssessmentQuestion();
        refreshAssessmentButtons();


        return true;

    }


    /* =========================================
       SHOW CURRENT QUESTION
    ========================================= */

    function showAssessmentQuestion() {

        const assessment =
            window.currentAssessment;


        if (!assessment) {

            return;

        }


        const question =
            assessment.questions[
                assessment.currentQuestion
            ];


        if (!question) {

            finishAssessment();

            return;

        }


        let html =

            '<div class="activity">' +

                '<h2>' +

                    '📝 ' +

                    escapeHTML(

                        assessmentData[
                            assessment.type
                        ].title

                    ) +

                '</h2>' +

                '<h3>' +

                    'Question ' +

                    (

                        assessment.currentQuestion +
                        1

                    ) +

                    ' of ' +

                    assessment.questions.length +

                '</h3>' +

                '<p>' +

                    escapeHTML(
                        question.question
                    ) +

                '</p>';


        question.options.forEach(

            function (option, optionIndex) {

                html +=

                    '<button ' +

                        'type="button" ' +

                        'class="assessment-option" ' +

                        'data-answer="' +

                            escapeHTML(option) +

                        '" ' +

                        'style="display:block;margin:10px 0;padding:10px;font-size:1rem;"' +

                    '>' +

                        '<strong>' +

                            ANSWER_LABELS[optionIndex] +

                        '.</strong> ' +

                        escapeHTML(option) +

                    '</button>';

            }

        );


        html +=
            '</div>';


        show(html);


        /*
         * Use event listeners instead of
         * executable inline answer handlers.
         */

        if (
            typeof document ===
                "undefined"
        ) {

            return;

        }


        const buttons =
            document.querySelectorAll(
                ".assessment-option"
            );


        buttons.forEach(

            function (button) {

                button.addEventListener(

                    "click",

                    function () {

                        answerAssessment(

                            button.getAttribute(
                                "data-answer"
                            )

                        );

                    },

                    {
                        once:
                            true
                    }

                );

            }

        );

    }


    /* =========================================
       ANSWER QUESTION
    ========================================= */

    async function answerAssessment(answer) {

        const assessment =
            window.currentAssessment;


        if (!assessment) {

            return block(
                "No active assessment session is available."
            );

        }


        if (!isAuthorized()) {

            window.currentAssessment =
                null;

            return block(
                "The authorised assessment session is no longer available."
            );

        }


        const question =
            assessment.questions[
                assessment.currentQuestion
            ];


        if (!question) {

            return await finishAssessment();

        }


        if (

            String(answer) ===
            String(question.answer)

        ) {

            assessment.score +=
                1;

        }


        assessment.currentQuestion +=
            1;


        if (

            assessment.currentQuestion >=
            assessment.questions.length

        ) {

            await finishAssessment();

        } else {

            showAssessmentQuestion();

        }

    }


    /* =========================================
       SAVE RESULT THROUGH CORE
    ========================================= */

    async function saveResult(result) {
        const core = getCore();
        if (!isAuthorized() || !core || !core.assessments ||
            typeof core.assessments.add !== "function") return false;

        const module = window.PacificEducationFormalAssessmentSubmissionModule;
        if (!module || typeof module.create !== "function") return false;

        const state = typeof core.getState === "function" ? core.getState() : {};
        const roster = window.PacificEducationTeacherClassRosterContext;
        const selectedClass = roster && typeof roster.getClass === "function"
            ? roster.getClass(result.classId) : null;
        const context = {
            studentId: state && state.student
                ? (state.student.studentId || state.student.id || null) : null,
            classLevel: selectedClass && selectedClass.level ? String(selectedClass.level) : "",
            subject: state && state.lesson && state.lesson.subject
                ? String(state.lesson.subject) : "",
            term: state && state.lesson && state.lesson.term
                ? String(state.lesson.term) : ""
        };
        const submission = module.create({ window: window });
        try {
            const committed = await submission.submitResult({ result: result, context: context });
            if (!committed || committed.ready !== true ||
                !["committed", "already_committed"].includes(committed.status)) return false;
        } catch (error) {
            console.warn("Canonical formal assessment evidence was not confirmed:", error);
            return false;
        }

        // Core remains the protected progression gate. Reuse an existing result
        // by its stable session ID if a page interruption happened after Core saved.
        let saved = null;
        try {
            if (typeof core.assessments.getById === "function") {
                saved = core.assessments.getById(result.assessmentId);
            }
            if (!saved) {
                saved = core.assessments.add(Object.assign({}, result, { classId: getSelectedClassId() }));
            }
        } catch (error) {
            console.warn("Core could not accept the canonical assessment result yet:", error);
            return false;
        }
        if (!saved) return false;

        // Compatibility cache only. Never replace malformed legacy bytes with an
        // empty array; canonical evidence and Core remain the authoritative pilot paths.
        try {
            const raw = window.localStorage.getItem(RESULTS_KEY);
            let history = [];
            if (raw != null && raw !== "") {
                const parsed = JSON.parse(raw);
                if (!Array.isArray(parsed)) throw new Error("Assessment cache is not an array.");
                history = parsed;
            }
            const existing = history.findIndex(item => item && item.assessmentId === result.assessmentId);
            if (existing >= 0) history[existing] = result;
            else history.push(result);
            window.localStorage.setItem(RESULTS_KEY, JSON.stringify(history));
            window.localStorage.setItem(result.type + "Assessment", result.percentage + "%");
        } catch (error) {
            console.warn("Assessment compatibility cache was preserved; canonical result remains saved.");
        }

        submission.acknowledge(result.assessmentId);
        return true;
    }


    /* =========================================
       FINISH ASSESSMENT
    ========================================= */

    async function finishAssessment() {

        const assessment =
            window.currentAssessment;


        if (!assessment) {

            return false;

        }

        // A previous finish call may still be awaiting canonical evidence
        // persistence. Do not start a second save for the same live session.
        if (assessment.saveInProgress === true) {
            return false;
        }


        if (!isAuthorized()) {

            window.currentAssessment =
                null;

            return block(
                "The authorised assessment session is no longer available."
            );

        }


        const total =
            assessment.questions.length;


        const percentage =
            total > 0

                ? Math.round(

                    (
                        assessment.score /
                        total

                    ) *

                    100

                )

                : 0;


        const passed =
            percentage >=
            PASS_MARK;


        const classId = getSelectedClassId();
        if (!classId) {
            window.currentAssessment = null;
            return block("Select an existing Class Reference before saving the assessment result.");
        }

        const assessmentDay =
            assessmentData[
                assessment.type
            ].day;


        // Keep the completion timestamp stable across save retries. The
        // submission service fingerprints the result to prevent assessment-ID
        // reuse with changed data; generating a new timestamp on every retry
        // would incorrectly turn a safe retry into an identity collision.
        if (!assessment.completedAt) {
            assessment.completedAt = new Date().toISOString();
        }

        const result = {

            assessmentId:
                assessment.assessmentId,


            type:
                assessment.type,

            classId:
                classId,


            day:
                assessmentDay,


            score:
                assessment.score,


            total:
                total,


            percentage:
                percentage,


            passed:
                passed,


            completedAt:
                assessment.completedAt

        };


        /*
         * Core must accept the result before
         * any progression is unlocked.
         */

        assessment.saveInProgress = true;
        if (!(await saveResult(result))) {
            assessment.saveInProgress = false;

            // Keep the current assessment and stable result identity available.
            // Provide a real retry action; otherwise the learner would be stranded
            // at the final question with no way to retry the canonical save.
            show(
                '<div class="activity">' +
                    '<h2>🔒 Assessment save needs retry</h2>' +
                    '<p>The result was not confirmed. No progression was unlocked. Please retry saving before leaving this assessment.</p>' +
                    '<button type="button" id="retryAssessmentSaveButton">Retry saving assessment</button>' +
                '</div>'
            );
            const retryButton = document.getElementById("retryAssessmentSaveButton");
            if (retryButton) {
                retryButton.addEventListener("click", function () {
                    finishAssessment();
                }, { once: true });
            }
            return false;

        }


        /* =====================================
           DAY 30 ALPHABET
        ===================================== */

        if (

            assessment.type ===
                "alphabet" &&

            assessmentDay ===
                30

        ) {

            try {

                window.localStorage.setItem(

                    "alphabetAssessmentPassed",

                    passed
                        ? "true"
                        : "false"

                );

            } catch (error) {

                console.warn(
                    "Alphabet assessment status cache could not be updated."
                );

            }


            if (passed) {

                setProgressionDay(

                    31,

                    "in_progress"

                );

            }

        }


        /* =====================================
           DAY 60 PHONICS
        ===================================== */

        if (

            assessment.type ===
                "phonics" &&

            assessmentDay ===
                60

        ) {

            try {

                window.localStorage.setItem(

                    "phonicsAssessmentPassed",

                    passed
                        ? "true"
                        : "false"

                );

            } catch (error) {

                console.warn(
                    "Phonics assessment status cache could not be updated."
                );

            }


            if (passed) {

                setProgressionDay(

                    61,

                    "in_progress"

                );

            } else {

                setProgressionDay(

                    60,

                    "assessment_practice_required"

                );

            }

        }


        /* =====================================
           DASHBOARD REFRESH
        ===================================== */

        if (

            typeof window.refreshAllDashboards ===
                "function"

        ) {

            window.refreshAllDashboards();

        }


        refreshAssessmentButtons();


        /* =====================================
           RESULT MESSAGE
        ===================================== */

        let message =
            "";


        if (passed) {

            message +=

                "<p>" +

                    "🎉 You scored " +

                    "<strong>" +

                        percentage +

                        "%" +

                    "</strong>." +

                "</p>" +

                "<p>" +

                    "✅ Assessment passed." +

                "</p>";

        } else {

            message +=

                "<p>" +

                    "You scored " +

                    "<strong>" +

                        percentage +

                        "%" +

                    "</strong>." +

                "</p>" +

                "<p>" +

                    "📚 The pass mark is " +

                    "<strong>" +

                        PASS_MARK +

                        "%" +

                    "</strong>. " +

                    "Additional practice is recommended." +

                "</p>";

        }


        if (

            assessment.type ===
                "alphabet" &&

            assessmentDay ===
                30 &&

            passed

        ) {

            message +=

                "<p>" +

                    "🔓 Day 31 has been unlocked." +

                "</p>";

        }


        if (

            assessment.type ===
                "phonics" &&

            assessmentDay ===
                60 &&

            passed

        ) {

            message +=

                "<p>" +

                    "🔓 Day 61 has been unlocked." +

                "</p>";

        }


        if (

            assessment.type ===
                "phonics" &&

            assessmentDay ===
                60 &&

            !passed

        ) {

            message +=

                "<p>" +

                    "📖 Please continue practising before attempting the Day 60 checkpoint again." +

                "</p>";

        }


        show(

            '<div class="activity">' +

                '<h2>Assessment Result</h2>' +

                message +

            '</div>'

        );


        window.currentAssessment =
            null;


        return result;

    }


    /* =========================================
       INITIAL BUTTON STATE
    ========================================= */

    refreshAssessmentButtons();


    /* =========================================
       PUBLIC FUNCTIONS
    ========================================= */

    window.startAssessment =
        startAssessment;


    window.finishAssessment =
        finishAssessment;


    window.startAlphabetAssessment =
        function () {

            return startAssessment(
                "alphabet"
            );

        };


    window.startPhonicsAssessment =
        function () {

            return startAssessment(
                "phonics"
            );

        };


    /* =========================================
       PUBLIC API
    ========================================= */

    window.PacificEducationAssessments = {

        version:
            VERSION,

        passMark:
            PASS_MARK,

        getAssessment:
            function (type) {

                return assessmentData[type] ||
                    null;

            },

        getCurrentDay:
            getCurrentDay,

        canStart:
            canStartAssessment,

        start:
            startAssessment,

        startAlphabet:
            function () {

                return startAssessment(
                    "alphabet"
                );

            },

        startPhonics:
            function () {

                return startAssessment(
                    "phonics"
                );

            },

        finish:
            finishAssessment,

        refreshButtons:
            refreshAssessmentButtons

    };


})(window);

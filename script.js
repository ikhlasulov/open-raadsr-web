(function () {
    const QUESTION_COUNT = RAADS_QUESTIONS.length;
    const ANSWER_KEYS = ["answer_true_both", "answer_true_now", "answer_true_young", "answer_never"];

    class RaadsApp {
        constructor() {
            this.currentQuestion = 1;
            this.userAnswers = {};
            this.testActive = false;
            this.currentLang = "en";
            this.startTime = 0;
            this.elapsedSeconds = 0;

            this.screens = {
                intro: document.getElementById("intro-screen"),
                test: document.getElementById("test-screen"),
                result: document.getElementById("result-screen")
            };

            this.dom = {
                langSelect: document.getElementById("lang-select"),
                startBtn: document.getElementById("start-btn"),
                progressFill: document.getElementById("progress-fill"),
                progressContainer: document.getElementById("progress-container"),
                questionText: document.getElementById("question-text"),
                answers: document.getElementById("answers-container"),
                prevBtn: document.getElementById("btn-prev"),
                nextBtn: document.getElementById("btn-next"),
                confirmModal: document.getElementById("confirm-modal"),
                finalScore: document.getElementById("final-score"),
                finalScoreMax: document.getElementById("final-score-max"),
                finalDiagnosis: document.getElementById("final-diagnosis"),
                timeTaken: document.getElementById("time-taken"),
                cutoffValue: document.getElementById("cutoff-value"),
                subscaleBody: document.getElementById("subscale-table-body"),
                resultChart: document.getElementById("result-chart"),
                interpretationText: document.getElementById("interpretation-text"),
                resultGroup: document.getElementById("result-group"),
                resultGroupDetail: document.getElementById("result-group-detail")
            };
        }

        init() {
            window.addEventListener("beforeunload", (e) => {
                if (this.testActive) {
                    e.preventDefault();
                    e.returnValue = "";
                }
            });

            window.addEventListener("resize", () => {
                this.reserveIntroLayout();
                if (!this.screens.test.classList.contains("hidden")) {
                    this.reserveQuestionHeight();
                }
            });

            document.addEventListener("keydown", (event) => this.handleKeydown(event));

            // Browsers may restore a previously selected option on reload or
            // back/forward navigation without firing "change"; keep the
            // control in sync with the language actually applied.
            window.addEventListener("pageshow", () => this.syncLanguageSelect());

            this.determineLanguage();
            this.applyTranslations();
            this.updateMetaTitle();
            this.reserveIntroLayout();
            this.registerServiceWorker();

            if (document.fonts && document.fonts.ready) {
                document.fonts.ready.then(() => {
                    this.reserveIntroLayout();
                    if (!this.screens.test.classList.contains("hidden")) {
                        this.reserveQuestionHeight();
                    }
                });
            }
        }

        registerServiceWorker() {
            if (!("serviceWorker" in navigator)) return;
            const local = ["localhost", "127.0.0.1", "[::1]"].indexOf(location.hostname) !== -1;
            if (location.protocol !== "https:" && !local) return;

            window.addEventListener("load", () => {
                navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" })
                    .catch(() => { /* offline support is optional */ });
            }, { once: true });
        }

        determineLanguage() {
            let lang = null;
            try { lang = localStorage.getItem("raads_lang"); } catch (e) { /* storage may be disabled */ }
            if (!lang) lang = (navigator.language || navigator.userLanguage || "en").substring(0, 2);
            this.currentLang = TRANSLATIONS[lang] ? lang : "en";
            document.documentElement.lang = this.currentLang;
            this.syncLanguageSelect();
        }

        syncLanguageSelect() {
            if (this.dom.langSelect) this.dom.langSelect.value = this.currentLang;
        }

        t(key) {
            const table = TRANSLATIONS[this.currentLang] || TRANSLATIONS.en;
            return table[key] !== undefined ? table[key] : (TRANSLATIONS.en[key] || key);
        }

        updateMetaTitle() {
            document.title = this.t("site_title");
        }

        applyTranslations() {
            document.querySelectorAll("[data-i18n]").forEach((el) => {
                el.innerText = this.t(el.getAttribute("data-i18n"));
            });
            this.syncLanguageSelect();
        }

        /* Keep the intro from changing height when text wraps or the language
           changes: every block is at least as tall as its tallest translation. */
        reserveIntroLayout() {
            if (this.screens.intro.classList.contains("hidden")) return;
            const intro = this.screens.intro;
            const subtitle = intro.querySelector("h3");
            const box = intro.querySelector(".instruction-box");
            if (!box) return;

            const els = Array.from(intro.querySelectorAll("[data-i18n]"));
            const saved = els.map((el) => el.textContent);
            const langs = Object.keys(TRANSLATIONS);

            if (subtitle) subtitle.style.minHeight = "";
            box.style.minHeight = "";

            let maxSubtitle = 0;
            let maxBox = 0;
            langs.forEach((lang) => {
                const table = TRANSLATIONS[lang];
                els.forEach((el) => {
                    const key = el.getAttribute("data-i18n");
                    el.textContent = table[key] !== undefined ? table[key] : (TRANSLATIONS.en[key] || key);
                });
                if (subtitle) maxSubtitle = Math.max(maxSubtitle, subtitle.offsetHeight);
                maxBox = Math.max(maxBox, box.offsetHeight);
            });

            els.forEach((el, index) => { el.textContent = saved[index]; });
            if (subtitle) subtitle.style.minHeight = `${maxSubtitle}px`;
            box.style.minHeight = `${maxBox}px`;
        }

        /* Reserve room for the longest question so the answers and buttons keep
           their position from question to question. */
        reserveQuestionHeight() {
            const wrapper = document.querySelector(".test-wrapper");
            const card = document.querySelector(".question-card");
            if (!wrapper || !card || this.screens.test.classList.contains("hidden")) return;

            const probe = document.createElement("div");
            probe.className = "question-card question-probe";
            probe.setAttribute("aria-hidden", "true");
            const text = document.createElement("p");
            text.className = "question-text";
            probe.appendChild(text);
            wrapper.appendChild(probe);

            let maxHeight = 0;
            RAADS_QUESTIONS.forEach((q) => {
                text.innerText = q[this.currentLang] || q.en;
                maxHeight = Math.max(maxHeight, probe.offsetHeight);
            });
            probe.remove();
            card.style.minHeight = `${maxHeight}px`;
        }

        changeLanguage(lang) {
            if (!TRANSLATIONS[lang]) return;
            try { localStorage.setItem("raads_lang", lang); } catch (e) { /* ignore */ }
            this.currentLang = lang;
            document.documentElement.lang = lang;
            this.syncLanguageSelect();
            this.applyTranslations();
            this.updateMetaTitle();
            this.reserveIntroLayout();
            if (this.testActive) {
                this.reserveQuestionHeight();
                this.renderQuestion();
            }
            if (!this.screens.result.classList.contains("hidden")) this.calculateResults();
        }

        startTest() {
            this.userAnswers = {};
            this.currentQuestion = 1;
            this.elapsedSeconds = 0;
            this.startTime = Date.now();
            this.testActive = true;

            this.screens.intro.classList.add("hidden");
            this.screens.result.classList.add("hidden");
            this.screens.test.classList.remove("hidden");
            this.reserveQuestionHeight();
            this.renderQuestion();
        }

        renderQuestion() {
            const q = RAADS_QUESTIONS[this.currentQuestion - 1];
            const labels = ANSWER_KEYS.map((key) => this.t(key));

            this.dom.progressContainer.innerText = this.t("progress_template").replace("{q}", q.id);
            this.dom.progressFill.style.width = `${(this.currentQuestion / QUESTION_COUNT) * 100}%`;
            this.dom.questionText.innerText = q[this.currentLang] || q.en;

            const selected = this.userAnswers[q.id];
            this.dom.answers.innerHTML = "";
            labels.forEach((label, index) => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "answer-btn" + (selected === index ? " selected" : "");
                btn.setAttribute("role", "radio");
                btn.setAttribute("aria-checked", selected === index ? "true" : "false");
                btn.tabIndex = (selected === undefined ? index === 0 : index === selected) ? 0 : -1;

                const badge = document.createElement("span");
                badge.className = "answer-index";
                badge.innerText = String(index + 1);
                btn.appendChild(badge);

                const text = document.createElement("span");
                text.innerText = label;
                btn.appendChild(text);

                btn.addEventListener("click", () => this.selectAnswer(index));
                this.dom.answers.appendChild(btn);
            });

            this.dom.prevBtn.disabled = this.currentQuestion === 1;
            const isLast = this.currentQuestion === QUESTION_COUNT;
            this.dom.nextBtn.innerText = isLast ? this.t("btn_finish") : this.t("btn_next");
            this.dom.nextBtn.classList.toggle("btn-finish", isLast);
            this.dom.nextBtn.disabled = this.userAnswers[q.id] === undefined;

            const focusable = this.dom.answers.querySelector('.answer-btn[tabindex="0"]');
            if (focusable) focusable.focus({ preventScroll: true });
        }

        handleKeydown(event) {
            if (this.dom.confirmModal && !this.dom.confirmModal.classList.contains("hidden")) {
                if (event.key === "Escape") {
                    event.preventDefault();
                    this.hideConfirm();
                    return;
                }
                if (event.key === "Tab") {
                    const buttons = Array.from(this.dom.confirmModal.querySelectorAll("button"));
                    if (buttons.length) {
                        event.preventDefault();
                        const current = buttons.indexOf(document.activeElement);
                        const step = event.shiftKey ? -1 : 1;
                        const next = current === -1
                            ? (event.shiftKey ? buttons.length - 1 : 0)
                            : (current + step + buttons.length) % buttons.length;
                        buttons[next].focus();
                    }
                }
                return;
            }

            if (this.screens.test.classList.contains("hidden")) return;
            if (event.altKey || event.ctrlKey || event.metaKey) return;

            // Left/Right move between statements, like page navigation.
            if (event.key === "ArrowLeft") {
                event.preventDefault();
                this.prevQuestion();
                return;
            }
            if (event.key === "ArrowRight") {
                event.preventDefault();
                this.nextQuestion();
                return;
            }

            const answers = this.dom.answers;
            const target = event.target;
            if (!target || !answers.contains(target)) return;

            const buttons = Array.from(answers.children);
            const index = buttons.indexOf(target);
            if (index === -1) return;

            // Up/Down move and select within the radio group.
            if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
            event.preventDefault();
            const step = event.key === "ArrowDown" ? 1 : -1;
            const next = (index + step + buttons.length) % buttons.length;
            this.selectAnswer(next);
            buttons[next].focus();
        }

        selectAnswer(index) {
            const q = RAADS_QUESTIONS[this.currentQuestion - 1];
            this.userAnswers[q.id] = index;

            const buttons = this.dom.answers.children;
            for (let i = 0; i < buttons.length; i++) {
                const selected = i === index;
                buttons[i].classList.toggle("selected", selected);
                buttons[i].setAttribute("aria-checked", selected ? "true" : "false");
                buttons[i].tabIndex = selected ? 0 : -1;
            }
            this.dom.nextBtn.disabled = false;
        }

        nextQuestion() {
            const q = RAADS_QUESTIONS[this.currentQuestion - 1];
            if (this.userAnswers[q.id] === undefined) return;
            if (this.currentQuestion < QUESTION_COUNT) {
                this.currentQuestion++;
                this.renderQuestion();
            } else {
                this.finishTest();
            }
        }

        prevQuestion() {
            if (this.currentQuestion > 1) {
                this.currentQuestion--;
                this.renderQuestion();
            }
        }

        finishTest() {
            if (Object.keys(this.userAnswers).length < QUESTION_COUNT) return;
            this.elapsedSeconds = Math.max(0, Math.round((Date.now() - this.startTime) / 1000));
            this.testActive = false;
            this.screens.test.classList.add("hidden");
            this.screens.result.classList.remove("hidden");
            this.calculateResults();

            const returnBtn = this.screens.result.querySelector("button");
            if (returnBtn) returnBtn.focus({ preventScroll: true });
        }

        confirmEndTest() {
            if (!this.dom.confirmModal) return;
            this.dom.confirmModal.classList.remove("hidden");
            const cancel = this.dom.confirmModal.querySelector(".btn-cancel");
            if (cancel) cancel.focus({ preventScroll: true });
        }

        hideConfirm() {
            if (!this.dom.confirmModal) return;
            this.dom.confirmModal.classList.add("hidden");
            if (!this.screens.test.classList.contains("hidden")) {
                const endBtn = this.screens.test.querySelector(".btn-cancel");
                if (endBtn) endBtn.focus({ preventScroll: true });
            }
        }

        forceEnd() {
            this.hideConfirm();
            this.resetApp();
        }

        resetApp() {
            this.testActive = false;
            if (this.dom.confirmModal) this.dom.confirmModal.classList.add("hidden");
            this.screens.test.classList.add("hidden");
            this.screens.result.classList.add("hidden");
            this.screens.intro.classList.remove("hidden");
            this.currentQuestion = 1;
            this.userAnswers = {};
            this.elapsedSeconds = 0;
            this.reserveIntroLayout();
            if (this.dom.startBtn) this.dom.startBtn.focus({ preventScroll: true });
        }

        formatTime(seconds) {
            const m = Math.floor(seconds / 60);
            const s = seconds % 60;
            return `${m}:${s < 10 ? "0" : ""}${s}`;
        }

        calculateResults() {
            const subscaleScores = { social: 0, interests: 0, language: 0, sensory: 0 };
            let total = 0;

            RAADS_QUESTIONS.forEach((q) => {
                const answer = this.userAnswers[q.id];
                if (answer === undefined) return;
                const score = q.reverse ? answer : 3 - answer;
                total += score;
                subscaleScores[q.subscale] += score;
            });

            const totalAbove = total >= RAADS_TOTAL_CUTOFF;
            this.dom.finalScore.innerText = total;
            this.dom.finalScoreMax.innerText = this.t("score_max");
            this.dom.finalDiagnosis.innerText = totalAbove
                ? this.t("diag_high")
                : this.t("diag_low");
            this.dom.finalDiagnosis.classList.toggle("above", totalAbove);
            this.dom.finalDiagnosis.classList.toggle("below", !totalAbove);
            this.renderResultChart(total);

            const seconds = this.elapsedSeconds || Math.max(0, Math.round((Date.now() - this.startTime) / 1000));
            this.dom.timeTaken.innerText = this.formatTime(seconds);
            this.dom.cutoffValue.innerText = String(RAADS_TOTAL_CUTOFF);

            const interpretationKey = totalAbove ? "result_high" : "result_low";
            this.dom.interpretationText.innerText = this.t(interpretationKey).replace("{score}", total);

            const subsAbove = RAADS_SUBSCALES.filter((sub) => subscaleScores[sub.key] >= sub.threshold).length;
            let groupKey;
            if (!totalAbove) groupKey = "group_none";
            else if (total <= 100) groupKey = "group_asperger";
            else if (total <= 140) groupKey = "group_level1";
            else if (total <= 180) groupKey = "group_level2";
            else groupKey = "group_level3";
            this.dom.resultGroup.innerText = this.t(groupKey);
            this.dom.resultGroup.classList.toggle("above", totalAbove);
            this.dom.resultGroup.classList.toggle("below", !totalAbove);
            this.dom.resultGroupDetail.innerText = this.t(totalAbove ? "group_detail_above" : "group_detail_below")
                .replace("{score}", total)
                .replace("{subs}", subsAbove);

            const tbody = this.dom.subscaleBody;
            tbody.innerHTML = "";
            RAADS_SUBSCALES.forEach((sub) => {
                const score = subscaleScores[sub.key];
                const above = score >= sub.threshold;

                const tr = document.createElement("tr");

                const name = document.createElement("td");
                name.className = "subscale-name";
                name.innerText = this.t(`subscale_${sub.key}`);
                tr.appendChild(name);

                const scoreCell = document.createElement("td");
                scoreCell.className = "subscale-score";
                const scoreValue = document.createElement("span");
                scoreValue.className = "score-value";
                scoreValue.innerText = String(score);
                const scoreMax = document.createElement("span");
                scoreMax.className = "score-max-cell";
                scoreMax.innerText = ` / ${sub.max}`;
                scoreCell.appendChild(scoreValue);
                scoreCell.appendChild(scoreMax);
                tr.appendChild(scoreCell);

                const thresholdCell = document.createElement("td");
                thresholdCell.className = "subscale-threshold";
                thresholdCell.innerText = String(sub.threshold);
                tr.appendChild(thresholdCell);

                const status = document.createElement("td");
                status.className = "status-cell " + (above ? "above" : "below");
                status.innerText = this.t(above ? "status_above" : "status_below");
                tr.appendChild(status);

                tbody.appendChild(tr);
            });
        }

        renderResultChart(total) {
            const host = this.dom.resultChart;
            if (!host) return;

            const width = 400;
            const height = 118;
            const pad = 8;
            const baseline = 90;
            const plotWidth = width - pad * 2;
            const x = (value) => pad + (value / RAADS_TOTAL_MAX) * plotWidth;
            const mean = 120;
            const sigma = 42;
            const amplitude = 64;
            const y = (value) => baseline - amplitude * Math.exp(-Math.pow(value - mean, 2) / (2 * sigma * sigma));

            let path = "";
            for (let value = 0; value <= RAADS_TOTAL_MAX; value += 4) {
                path += (value === 0 ? "M" : "L") + x(value).toFixed(1) + " " + y(value).toFixed(1) + " ";
            }
            const area = path + `L ${x(RAADS_TOTAL_MAX).toFixed(1)} ${baseline} L ${x(0).toFixed(1)} ${baseline} Z`;

            const cutoffX = x(RAADS_TOTAL_CUTOFF);
            const scoreX = x(total);
            const scoreY = y(total);
            const anchor = scoreX > width * 0.8 ? "end" : (scoreX < width * 0.2 ? "start" : "middle");
            const scoreTextY = Math.max(14, scoreY - 10);
            const aria = this.t("chart_aria").replace("{score}", total);
            const cutoffText = this.t("chart_cutoff");

            host.innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${aria}">
                <defs>
                    <linearGradient id="raads-chart-fill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.12"/>
                        <stop offset="100%" stop-color="#ffffff" stop-opacity="0.02"/>
                    </linearGradient>
                </defs>
                <path d="${area}" fill="url(#raads-chart-fill)"/>
                <path d="${path}" fill="none" stroke="#858990" stroke-width="1.5"/>
                <line x1="${pad}" y1="${baseline}" x2="${width - pad}" y2="${baseline}" stroke="#3a3a3a" stroke-width="1"/>
                <line x1="${cutoffX.toFixed(1)}" y1="22" x2="${cutoffX.toFixed(1)}" y2="${baseline}" stroke="#8a8e94" stroke-width="1" stroke-dasharray="3 3"/>
                <line x1="${scoreX.toFixed(1)}" y1="${scoreY.toFixed(1)}" x2="${scoreX.toFixed(1)}" y2="${baseline}" stroke="#ffffff" stroke-opacity="0.4" stroke-width="1" stroke-dasharray="3 3"/>
                <circle cx="${scoreX.toFixed(1)}" cy="${scoreY.toFixed(1)}" r="5" fill="#ffffff" stroke="#121212" stroke-width="1.5"/>
                <text x="${scoreX.toFixed(1)}" y="${scoreTextY.toFixed(1)}" text-anchor="${anchor}" fill="#ffffff" font-size="13" font-family="Ubuntu, sans-serif">${total}</text>
                <text x="${pad}" y="${baseline + 18}" text-anchor="start" fill="#8a8e94" font-size="12" font-family="Ubuntu, sans-serif">0</text>
                <text x="${cutoffX.toFixed(1)}" y="${baseline + 18}" text-anchor="middle" fill="#8a8e94" font-size="12" font-family="Ubuntu, sans-serif">${cutoffText}</text>
                <text x="${width - pad}" y="${baseline + 18}" text-anchor="end" fill="#8a8e94" font-size="12" font-family="Ubuntu, sans-serif">240</text>
            </svg>`;
        }
    }

    window.app = new RaadsApp();
    window.app.init();
})();

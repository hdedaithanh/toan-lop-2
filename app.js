/**
 * Toán Lớp 2 - Ứng dụng luyện tập & thi thử học kỳ
 */

(function () {
  const STORAGE_KEY = "toan_lop_2_progress_v1";
  const LETTERS = ["A", "B", "C", "D"];

  const Data = window.ToanLop2Data;
  const mainEl = document.getElementById("main-content");
  const totalStarsEl = document.getElementById("total-stars");
  const totalCorrectEl = document.getElementById("total-correct");
  const btnHome = document.getElementById("btn-home");
  const btnSound = document.getElementById("btn-sound");

  // ===== TRẠNG THÁI LƯU TRỮ =====
  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return {
      totalCorrect: 0,
      soundEnabled: true,
      topicStars: {}, // { [topicId]: 0..3 }
      wrongBank: [], // lưu các câu làm sai để ôn lại
    };
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (_) {}
  }

  let progress = loadProgress();

  // ===== ÂM THANH NHẸ NHÀNG (WEB AUDIO API) =====
  let audioCtx = null;
  let cachedViFemaleVoice = null;

  function pickVietnameseFemaleVoice() {
    try {
      if (!("speechSynthesis" in window)) return null;
      const voices = window.speechSynthesis.getVoices();
      if (!voices || !voices.length) return null;

      const viVoices = voices.filter((v) =>
        (v.lang || "").toLowerCase().startsWith("vi")
      );
      if (!viVoices.length) return null;

      // Ưu tiên: Google Tiếng Việt -> Microsoft HoaiMy (nữ tự nhiên) -> giọng nữ khác
      const googleVoice = viVoices.find((v) =>
        v.name.toLowerCase().includes("google")
      );
      if (googleVoice) return googleVoice;

      const hoaiMyVoice = viVoices.find((v) =>
        /hoaimy|hoài my/i.test(v.name)
      );
      if (hoaiMyVoice) return hoaiMyVoice;

      const femaleVoice = viVoices.find(
        (v) =>
          /female|nữ|linh|mai|lan|chi|hoa|my/i.test(v.name) &&
          !/namminh|nam minh|male|an\b/i.test(v.name)
      );
      if (femaleVoice) return femaleVoice;

      const notMale = viVoices.find(
        (v) => !/namminh|nam minh|male/i.test(v.name)
      );
      return notMale || viVoices[0];
    } catch (_) {
      return null;
    }
  }

  if ("speechSynthesis" in window) {
    cachedViFemaleVoice = pickVietnameseFemaleVoice();
    window.speechSynthesis.onvoiceschanged = function () {
      cachedViFemaleVoice = pickVietnameseFemaleVoice();
    };
  }

  function speakFeedback(text) {
    if (!progress.soundEnabled) return;
    try {
      if (!("speechSynthesis" in window)) return;
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
      if (typeof window.speechSynthesis.resume === "function") {
        window.speechSynthesis.resume();
      }
      const utter = new SpeechSynthesisUtterance(text);
      const voice = cachedViFemaleVoice || pickVietnameseFemaleVoice();
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang || "vi-VN";
      } else {
        utter.lang = "vi-VN";
      }
      utter.rate = 0.92;
      utter.pitch = 1.05;
      utter.volume = 1.0;
      utter.onerror = function () {
        // Nếu giọng chọn trước bị lỗi kết nối, thử lại bằng giọng mặc định vi-VN
        try {
          if (utter.voice) {
            const fallback = new SpeechSynthesisUtterance(text);
            fallback.lang = "vi-VN";
            fallback.rate = 0.95;
            window.speechSynthesis.speak(fallback);
          }
        } catch (_) {}
      };
      window.speechSynthesis.speak(utter);
    } catch (_) {}
  }

  const VOICE_FILES = {
    good: "audio/good.mp3",
    wrong: "audio/wrong.mp3",
    win10: "audio/win10.mp3",
  };
  let currentVoiceAudio = null;

  function playVoice(key, fallbackText) {
    if (!progress.soundEnabled) return;
    try {
      if (currentVoiceAudio) {
        currentVoiceAudio.pause();
        currentVoiceAudio.currentTime = 0;
      }
      const audio = new Audio(VOICE_FILES[key]);
      currentVoiceAudio = audio;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => speakFeedback(fallbackText));
      }
    } catch (_) {
      speakFeedback(fallbackText);
    }
  }

  function playTone(type) {
    if (!progress.soundEnabled) return;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        audioCtx = new Ctx();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      const now = audioCtx.currentTime;
      if (type === "correct") {
        [523.25, 659.25, 783.99].forEach((freq, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now + idx * 0.08);
          gain.gain.setValueAtTime(0.1, now + idx * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.18);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + idx * 0.08);
          osc.stop(now + idx * 0.08 + 0.19);
        });
        playVoice("good", "Bé thật giỏi");
      } else if (type === "wrong") {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.linearRampToValueAtTime(180, now + 0.18);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.21);
        playVoice("wrong", "Bé sai rồi");
      } else if (type === "finish") {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now + idx * 0.1);
          gain.gain.setValueAtTime(0.11, now + idx * 0.1);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.28);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + idx * 0.1);
          osc.stop(now + idx * 0.1 + 0.3);
        });
      } else if (type === "applause") {
        // Nhạc chúc mừng + tiếng vỗ tay rộn ràng
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, now + idx * 0.08);
          gain.gain.setValueAtTime(0.12, now + idx * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.35);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + idx * 0.08);
          osc.stop(now + idx * 0.08 + 0.36);
        });

        // Tạo 18 nhịp vỗ tay bằng noise lọc bandpass
        const bufSize = Math.floor(audioCtx.sampleRate * 0.06);
        const noiseBuf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
        const data = noiseBuf.getChannelData(0);
        for (let k = 0; k < bufSize; k++) {
          data[k] = (Math.random() * 2 - 1) * Math.exp(-k / (bufSize * 0.35));
        }

        for (let c = 0; c < 18; c++) {
          const t = now + 0.08 + c * 0.11 + (Math.random() * 0.04 - 0.02);
          const src = audioCtx.createBufferSource();
          src.buffer = noiseBuf;
          const filter = audioCtx.createBiquadFilter();
          filter.type = "bandpass";
          filter.frequency.setValueAtTime(1100 + Math.random() * 600, t);
          filter.Q.setValueAtTime(1.2, t);
          const g = audioCtx.createGain();
          g.gain.setValueAtTime(0.18 + Math.random() * 0.1, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
          src.connect(filter);
          filter.connect(g);
          g.connect(audioCtx.destination);
          src.start(t);
        }

        playVoice("win10", "Hoan hô! Bé thật giỏi, đạt mười điểm tuyệt đối!");
      }
    } catch (_) {}
  }

  // ===== TRẠNG THÁI GIAO DIỆN =====
  const DIFFICULTY_CONFIG = {
    easy: { label: "Dễ", icon: "🌱", minutes: 5, seconds: 5 * 60 },
    normal: { label: "Bình thường", icon: "📘", minutes: 7, seconds: 7 * 60 },
    hard: { label: "Khó", icon: "🔥", minutes: 10, seconds: 10 * 60 },
  };

  let state = {
    view: "home", // "home" | "quiz" | "summary"
    semesterTab: "1", // "1" | "2" | "all"
    difficulty: "normal", // "easy" | "normal" | "hard"
    session: null,
  };

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function updateHeaderStats() {
    const starsSum = Object.values(progress.topicStars).reduce((a, b) => a + b, 0);
    totalStarsEl.textContent = starsSum;
    totalCorrectEl.textContent = progress.totalCorrect;
    btnSound.textContent = progress.soundEnabled ? "🔊" : "🔇";
  }

  // ===== KHỞI TẠO PHIÊN LÀM BÀI =====
  const QUIZ_DURATION_SECONDS = 10 * 60; // 10 phút mỗi đề
  let timerId = null;

  function formatTime(sec) {
    const safe = Math.max(0, sec);
    const m = Math.floor(safe / 60);
    const s = safe % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function stopTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startTimer() {
    stopTimer();
    timerId = setInterval(() => {
      const s = state.session;
      if (!s || s.finished || state.view !== "quiz") {
        stopTimer();
        return;
      }
      s.remainingSeconds = Math.max(0, s.remainingSeconds - 1);
      s.elapsedSeconds += 1;

      const timerEl = document.getElementById("quiz-timer");
      if (timerEl) {
        timerEl.textContent = `⏱️ ${formatTime(s.remainingSeconds)}`;
        if (s.remainingSeconds <= 60) {
          timerEl.classList.add("warning");
        }
      }

      if (s.remainingSeconds <= 0) {
        finishSession(true);
      }
    }, 1000);
  }

  function getSessionDurationSeconds(diff) {
    return (DIFFICULTY_CONFIG[diff] || DIFFICULTY_CONFIG.normal).seconds;
  }

  function startPractice(topicId, diff) {
    const chosenDiff = diff || state.difficulty;
    const topic = Data.getTopicById(topicId);
    const questions = Data.generatePracticeSet(topicId, 10, chosenDiff);
    state.view = "quiz";
    state.session = {
      mode: "practice",
      id: topicId,
      difficulty: chosenDiff,
      title: topic.title,
      questions,
      answers: Array(questions.length).fill(null),
      currentIndex: 0,
      finished: false,
      remainingSeconds: getSessionDurationSeconds(chosenDiff),
      elapsedSeconds: 0,
      timedOut: false,
    };
    render();
    startTimer();
  }

  function startExam(semester, diff) {
    const chosenDiff = diff || state.difficulty;
    const questions = Data.generateExamSet(semester, chosenDiff);
    state.view = "quiz";
    state.session = {
      mode: "exam",
      id: `exam-hk${semester}`,
      difficulty: chosenDiff,
      title: `Đề thi thử Học kỳ ${semester}`,
      questions,
      answers: Array(questions.length).fill(null),
      currentIndex: 0,
      finished: false,
      remainingSeconds: getSessionDurationSeconds(chosenDiff),
      elapsedSeconds: 0,
      timedOut: false,
    };
    render();
    startTimer();
  }

  function startWrongReview() {
    if (!progress.wrongBank.length) return;
    const questions = progress.wrongBank.slice(0, 10);
    state.view = "quiz";
    state.session = {
      mode: "review",
      id: "wrong-review",
      difficulty: state.difficulty,
      title: "Ôn lại các câu làm sai",
      questions,
      answers: Array(questions.length).fill(null),
      currentIndex: 0,
      finished: false,
      remainingSeconds: getSessionDurationSeconds(state.difficulty),
      elapsedSeconds: 0,
      timedOut: false,
    };
    render();
    startTimer();
  }

  // ===== XỬ LÝ CHỌN ĐÁP ÁN =====
  function selectOption(optIndex) {
    const s = state.session;
    if (!s || s.finished) return;
    const idx = s.currentIndex;

    if (s.mode === "practice" || s.mode === "review") {
      if (s.answers[idx] !== null) return; // đã chọn rồi
      s.answers[idx] = optIndex;
      const q = s.questions[idx];
      const isRight = optIndex === q.correctIndex;
      if (isRight) {
        progress.totalCorrect += 1;
        playTone("correct");
        if (s.mode === "review") {
          progress.wrongBank = progress.wrongBank.filter((item) => item.prompt !== q.prompt);
        }
      } else {
        playTone("wrong");
        addWrongQuestion(q);
      }
      saveProgress();
      updateHeaderStats();
      render();
    } else {
      // exam mode: cho phép đổi đáp án trước khi nộp bài
      s.answers[idx] = optIndex;
      render();
    }
  }

  function addWrongQuestion(q) {
    const exists = progress.wrongBank.some((item) => item.prompt === q.prompt);
    if (!exists) {
      progress.wrongBank.unshift({
        prompt: q.prompt,
        svg: q.svg || null,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
        topicTitle: q.topicTitle,
      });
      if (progress.wrongBank.length > 20) {
        progress.wrongBank = progress.wrongBank.slice(0, 20);
      }
    }
  }

  function launchCelebration() {
    const layer = document.createElement("div");
    layer.className = "confetti-layer";
    const icons = ["👏", "🎉", "⭐", "🌟", "🎊"];
    for (let i = 0; i < 36; i++) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.textContent = icons[i % icons.length];
      piece.style.left = `${Math.random() * 96}%`;
      piece.style.animationDuration = `${2.2 + Math.random() * 1.4}s`;
      piece.style.animationDelay = `${Math.random() * 0.6}s`;
      layer.appendChild(piece);
    }
    document.body.appendChild(layer);
    setTimeout(() => {
      if (layer.parentNode) layer.parentNode.removeChild(layer);
    }, 4200);
  }

  function finishSession(timedOut) {
    const s = state.session;
    if (!s || s.finished) return;
    stopTimer();
    s.finished = true;
    s.timedOut = !!timedOut;

    let correctCount = 0;
    s.questions.forEach((q, i) => {
      const ans = s.answers[i];
      if (ans === q.correctIndex) {
        correctCount++;
        if (s.mode === "exam") {
          progress.totalCorrect += 1;
        }
      } else if (s.mode === "exam") {
        addWrongQuestion(q);
      }
    });

    const total = s.questions.length;
    const stars = correctCount >= total - 1 ? 3 : correctCount >= Math.ceil(total * 0.7) ? 2 : correctCount >= Math.ceil(total * 0.5) ? 1 : 0;

    if (s.mode === "practice" || s.mode === "exam") {
      const prev = progress.topicStars[s.id] || 0;
      if (stars > prev) {
        progress.topicStars[s.id] = stars;
      }
    }

    s.correctCount = correctCount;
    s.earnedStars = stars;
    saveProgress();
    updateHeaderStats();
    if (correctCount === total) {
      playTone("applause");
      launchCelebration();
    } else {
      playTone("finish");
    }
    state.view = "summary";
    render();
  }

  // ===== RENDER TRANG CHỦ =====
  function renderHome() {
    const filteredTopics = Data.TOPICS.filter((t) => {
      if (state.semesterTab === "all") return true;
      return String(t.semester) === state.semesterTab;
    });

    const wrongCount = progress.wrongBank.length;

    const topicCardsHTML = filteredTopics
      .map((t) => {
        const stars = progress.topicStars[t.id] || 0;
        const starIcons = "⭐".repeat(stars) + "☆".repeat(3 - stars);
        return `
          <article class="topic-card">
            <div class="topic-top">
              <div class="topic-icon" style="background: ${t.color}1A; color: ${t.color};">${t.icon}</div>
              <div>
                <span class="topic-badge">Học kỳ ${t.semester}</span>
                <h3 class="topic-title">${escapeHTML(t.title)}</h3>
                <p class="topic-desc">${escapeHTML(t.desc)}</p>
              </div>
            </div>
            <div class="topic-footer">
              <span class="topic-stars" title="Thành tích cao nhất">${starIcons}</span>
              <button class="btn btn-primary" type="button" data-practice="${t.id}">
                Luyện tập
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    mainEl.innerHTML = `
      <section class="hero-card">
        <div>
          <h2>Chào bé! Cùng ôn thi Toán Lớp 2 thật vui nhé 🎉</h2>
          <p>Các bài tập bám sát sách giáo khoa mới, mỗi câu có 4 đáp án A, B, C, D kèm giải thích dễ hiểu.</p>
        </div>
        <div class="hero-actions">
          <button class="btn btn-amber" type="button" id="btn-exam-hk1">📝 Thi thử Học kỳ 1</button>
          <button class="btn btn-white" type="button" id="btn-exam-hk2">📘 Thi thử Học kỳ 2</button>
        </div>
      </section>

      <div class="section-header">
        <h2 class="section-title">Chọn dạng toán luyện tập</h2>
        <div class="tabs" role="tablist" aria-label="Chọn học kỳ">
          <button class="tab-btn ${state.semesterTab === "1" ? "active" : ""}" data-tab="1" type="button">Học kỳ 1</button>
          <button class="tab-btn ${state.semesterTab === "2" ? "active" : ""}" data-tab="2" type="button">Học kỳ 2</button>
          <button class="tab-btn ${state.semesterTab === "all" ? "active" : ""}" data-tab="all" type="button">Tất cả</button>
        </div>
      </div>

      <div class="difficulty-bar" role="group" aria-label="Chọn mức độ">
        <span class="difficulty-label">🎯 Mức độ bài tập:</span>
        <div class="difficulty-group">
          ${["easy", "normal", "hard"]
            .map((key) => {
              const cfg = DIFFICULTY_CONFIG[key];
              return `<button class="diff-btn ${key} ${state.difficulty === key ? "active" : ""}" data-diff="${key}" type="button">
                ${cfg.icon} ${cfg.label} (${cfg.minutes} phút)
              </button>`;
            })
            .join("")}
        </div>
      </div>

      ${
        wrongCount > 0
          ? `<div style="margin-bottom: 16px;">
               <button class="btn btn-secondary" type="button" id="btn-wrong-review">
                 🔁 Ôn lại ${wrongCount} câu làm sai trước đó
               </button>
             </div>`
          : ""
      }

      <section class="topic-grid">
        ${topicCardsHTML}
      </section>
    `;

    document.getElementById("btn-exam-hk1").addEventListener("click", () => startExam(1));
    document.getElementById("btn-exam-hk2").addEventListener("click", () => startExam(2));

    const wrongBtn = document.getElementById("btn-wrong-review");
    if (wrongBtn) wrongBtn.addEventListener("click", startWrongReview);

    mainEl.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.semesterTab = btn.getAttribute("data-tab");
        render();
      });
    });

    mainEl.querySelectorAll("[data-diff]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.difficulty = btn.getAttribute("data-diff");
        render();
      });
    });

    mainEl.querySelectorAll("[data-practice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        startPractice(btn.getAttribute("data-practice"));
      });
    });
  }

  // ===== RENDER MÀN HÌNH LÀM BÀI =====
  function renderQuiz() {
    const s = state.session;
    const idx = s.currentIndex;
    const total = s.questions.length;
    const q = s.questions[idx];
    const chosen = s.answers[idx];
    const isPracticeLike = s.mode === "practice" || s.mode === "review";
    const showFeedback = isPracticeLike && chosen !== null;
    const percent = Math.round(((idx + 1) / total) * 100);

    const optionsHTML = q.options
      .map((opt, i) => {
        let cls = "option-btn";
        if (showFeedback) {
          if (i === q.correctIndex) cls += " correct";
          else if (i === chosen) cls += " wrong";
        } else if (chosen === i) {
          cls += " selected";
        }
        return `
          <button class="${cls}" type="button" data-opt="${i}" ${showFeedback ? "disabled" : ""}>
            <span class="option-letter">${LETTERS[i]}</span>
            <span>${escapeHTML(opt)}</span>
          </button>
        `;
      })
      .join("");

    const feedbackHTML = showFeedback
      ? `
        <div class="feedback-box ${chosen === q.correctIndex ? "ok" : "bad"}">
          <p class="feedback-title">
            ${chosen === q.correctIndex ? "🎉 Bé thật giỏi!" : `💡 Bé sai rồi! Đáp án đúng là ${LETTERS[q.correctIndex]}.`}
          </p>
          <p class="feedback-explain"><strong>Giải thích:</strong> ${escapeHTML(q.explanation)}</p>
        </div>
      `
      : "";

    const dotsHTML =
      s.mode === "exam"
        ? `<div class="exam-dots">
            ${s.questions
              .map((_, i) => {
                const cls = [
                  "dot-btn",
                  i === idx ? "current" : "",
                  s.answers[i] !== null ? "answered" : "",
                ]
                  .filter(Boolean)
                  .join(" ");
                return `<button class="${cls}" type="button" data-jump="${i}">${i + 1}</button>`;
              })
              .join("")}
           </div>`
        : "";

    const answeredCount = s.answers.filter((a) => a !== null).length;

    mainEl.innerHTML = `
      <section class="quiz-card">
        <div class="quiz-header">
          <button class="btn btn-secondary" type="button" id="btn-back-home">← Quay lại</button>
          <div class="quiz-meta">
            <span>${escapeHTML(s.title)}</span>
            <span>•</span>
            <span>Câu ${idx + 1}/${total}</span>
            <span id="quiz-timer" class="timer-pill ${s.remainingSeconds <= 60 ? "warning" : ""}" title="Thời gian còn lại">
              ⏱️ ${formatTime(s.remainingSeconds)}
            </span>
          </div>
        </div>

        <div class="progress-track">
          <div class="progress-fill" style="width: ${percent}%"></div>
        </div>

        ${q.topicTitle ? `<span class="question-topic-tag">${escapeHTML(q.topicTitle)}</span>` : ""}
        <h2 class="question-prompt">${escapeHTML(q.prompt)}</h2>

        ${q.svg ? `<div class="question-visual">${q.svg}</div>` : ""}

        <div class="options-grid">
          ${optionsHTML}
        </div>

        ${feedbackHTML}

        <div class="quiz-footer">
          <div>
            ${
              s.mode === "exam" && idx > 0
                ? `<button class="btn btn-secondary" type="button" id="btn-prev">← Câu trước</button>`
                : ""
            }
          </div>

          ${dotsHTML}

          <div>
            ${
              idx < total - 1
                ? `<button class="btn btn-primary" type="button" id="btn-next" ${isPracticeLike && chosen === null ? "disabled" : ""}>Câu tiếp theo →</button>`
                : `<button class="btn btn-amber" type="button" id="btn-finish" ${isPracticeLike && chosen === null ? "disabled" : ""}>
                     ${s.mode === "exam" ? `Nộp bài (${answeredCount}/${total})` : "Xem kết quả 🎉"}
                   </button>`
            }
          </div>
        </div>
      </section>
    `;

    document.getElementById("btn-back-home").addEventListener("click", () => {
      stopTimer();
      state.view = "home";
      state.session = null;
      render();
    });

    mainEl.querySelectorAll("[data-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectOption(Number(btn.getAttribute("data-opt")));
      });
    });

    mainEl.querySelectorAll("[data-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        s.currentIndex = Number(btn.getAttribute("data-jump"));
        render();
      });
    });

    const prevBtn = document.getElementById("btn-prev");
    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        s.currentIndex--;
        render();
      });
    }

    const nextBtn = document.getElementById("btn-next");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        s.currentIndex++;
        render();
      });
    }

    const finishBtn = document.getElementById("btn-finish");
    if (finishBtn) {
      finishBtn.addEventListener("click", () => finishSession(false));
    }
  }

  // ===== RENDER MÀN HÌNH KẾT QUẢ =====
  function renderSummary() {
    const s = state.session;
    const total = s.questions.length;
    const correct = s.correctCount;
    const score10 = ((correct / total) * 10).toFixed(correct === total || correct === 0 ? 0 : 1).replace(".0", "");

    let emoji = "👏";
    let message = "Cố gắng thêm chút nữa nhé!";
    if (correct === total) {
      emoji = "🏆";
      message = "Xuất sắc! Bé đạt điểm tuyệt đối!";
    } else if (correct >= Math.ceil(total * 0.8)) {
      emoji = "🌟";
      message = "Tuyệt vời! Bé nắm bài rất chắc!";
    } else if (correct >= Math.ceil(total * 0.5)) {
      emoji = "👍";
      message = "Khá lắm! Bé xem lại các câu sai để đạt 10 điểm nhé!";
    }

    const reviewHTML = s.questions
      .map((q, i) => {
        const chosen = s.answers[i];
        const ok = chosen === q.correctIndex;
        const chosenText = chosen !== null ? `${LETTERS[chosen]}. ${q.options[chosen]}` : "Chưa chọn";
        const rightText = `${LETTERS[q.correctIndex]}. ${q.options[q.correctIndex]}`;
        return `
          <div class="review-item ${ok ? "ok" : "bad"}">
            <div style="font-weight: 800; margin-bottom: 4px;">
              Câu ${i + 1}: ${escapeHTML(q.prompt)}
            </div>
            <div style="font-size: 0.92rem; margin-bottom: 4px;">
              Bé chọn: <strong>${escapeHTML(chosenText)}</strong>
              ${!ok ? ` • Đáp án đúng: <strong style="color: #16a34a;">${escapeHTML(rightText)}</strong>` : " ✅"}
            </div>
            <div style="font-size: 0.88rem; color: #475569;">
              <strong>Giải thích:</strong> ${escapeHTML(q.explanation)}
            </div>
          </div>
        `;
      })
      .join("");

    const usedSec = typeof s.elapsedSeconds === "number" ? s.elapsedSeconds : 0;
    const usedMin = Math.floor(usedSec / 60);
    const usedRem = usedSec % 60;
    const timeText = usedMin > 0 ? `${usedMin} phút ${usedRem} giây` : `${usedRem} giây`;

    const diffCfg = DIFFICULTY_CONFIG[s.difficulty] || DIFFICULTY_CONFIG.normal;

    mainEl.innerHTML = `
      <section class="summary-card">
        <div class="summary-emoji">${emoji}</div>
        <h2 style="margin: 0 0 6px;">${escapeHTML(s.title)} (${diffCfg.icon} ${diffCfg.label})</h2>
        ${s.timedOut ? `<p style="margin: 0 0 6px; color: #dc2626; font-weight: 800;">⏰ Đã hết ${diffCfg.minutes} phút làm bài!</p>` : ""}
        <p style="margin: 0; color: #475569; font-weight: 600;">${message}</p>
        ${correct === total ? `<div class="applause-banner">👏👏👏 Hoan hô! Bé đạt điểm 10 tuyệt đối! 👏👏👏</div>` : ""}
        <div class="summary-score">${score10} / 10 điểm</div>
        <div style="font-weight: 700; color: #b45309; margin-bottom: 4px;">
          Đúng ${correct}/${total} câu • Nhận được: ${"⭐".repeat(s.earnedStars) || "Chưa có sao"}
        </div>
        <div style="font-size: 0.9rem; color: #64748b; font-weight: 600; margin-bottom: 8px;">
          ⏱️ Thời gian làm bài: ${timeText}
        </div>

        <div class="summary-actions">
          <button class="btn btn-primary" type="button" id="btn-retry">🔄 Làm đề mới</button>
          <button class="btn btn-secondary" type="button" id="btn-go-home">🏠 Về trang chủ</button>
        </div>

        <div class="review-list">
          <h3 style="margin: 0 0 4px;">Chi tiết bài làm</h3>
          ${reviewHTML}
        </div>
      </section>
    `;

    document.getElementById("btn-retry").addEventListener("click", () => {
      if (s.mode === "exam") {
        startExam(s.id === "exam-hk1" ? 1 : 2, s.difficulty);
      } else if (s.mode === "review") {
        startWrongReview();
      } else {
        startPractice(s.id, s.difficulty);
      }
    });

    document.getElementById("btn-go-home").addEventListener("click", () => {
      state.view = "home";
      state.session = null;
      render();
    });
  }

  function render() {
    updateHeaderStats();
    if (state.view === "home") renderHome();
    else if (state.view === "quiz") renderQuiz();
    else if (state.view === "summary") renderSummary();
  }

  // ===== SỰ KIỆN TOÀN CỤC =====
  btnHome.addEventListener("click", () => {
    stopTimer();
    state.view = "home";
    state.session = null;
    render();
  });

  btnHome.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      stopTimer();
      state.view = "home";
      state.session = null;
      render();
    }
  });

  btnSound.addEventListener("click", () => {
    progress.soundEnabled = !progress.soundEnabled;
    saveProgress();
    updateHeaderStats();
  });

  // Hỗ trợ phím tắt A/B/C/D hoặc 1/2/3/4 và Enter khi làm bài
  document.addEventListener("keydown", (e) => {
    if (state.view !== "quiz" || !state.session) return;
    const key = e.key.toUpperCase();
    const map = { "1": 0, "2": 1, "3": 2, "4": 3, A: 0, B: 1, C: 2, D: 3 };
    if (key in map) {
      selectOption(map[key]);
    } else if (e.key === "Enter" || e.key === "ArrowRight") {
      const nextBtn = document.getElementById("btn-next");
      const finishBtn = document.getElementById("btn-finish");
      if (nextBtn && !nextBtn.disabled) nextBtn.click();
      else if (finishBtn && !finishBtn.disabled) finishBtn.click();
    }
  });

  render();
})();

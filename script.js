(() => {
  "use strict";

  /* ============================================================
     Grading scale (100-point → 8-level Thai scale)
     ============================================================ */
  const SCALE = [
    { min: 80, letter: "A",  point: 4.0, css: "grade-A" },
    { min: 75, letter: "B+", point: 3.5, css: "grade-Bp" },
    { min: 70, letter: "B",  point: 3.0, css: "grade-B" },
    { min: 65, letter: "C+", point: 2.5, css: "grade-Cp" },
    { min: 60, letter: "C",  point: 2.0, css: "grade-C" },
    { min: 55, letter: "D+", point: 1.5, css: "grade-Dp" },
    { min: 50, letter: "D",  point: 1.0, css: "grade-D" },
    { min: 0,  letter: "F",  point: 0.0, css: "grade-F" },
  ];

  function gradeFor(score) {
    if (score === null || Number.isNaN(score)) return null;
    const s = Math.max(0, Math.min(100, score));
    return SCALE.find((g) => s >= g.min);
  }

  /* ============================================================
     DOM refs
     ============================================================ */
  const listEl        = document.getElementById("subjectsList");
  const rowTemplate    = document.getElementById("rowTemplate");
  const addBtn         = document.getElementById("addSubjectBtn");
  const emptyState     = document.getElementById("emptyState");

  const gpaNumberEl    = document.getElementById("gpaNumber");
  const gpaRingFg      = document.getElementById("gpaRingFg");
  const totalCreditsEl = document.getElementById("totalCredits");
  const totalSubjectsEl= document.getElementById("totalSubjects");
  const mascotQuoteEl  = document.getElementById("mascotQuote");

  const mascot   = document.getElementById("mascot");
  const browL    = document.getElementById("browLeft");
  const browR    = document.getElementById("browRight");
  const mouth    = document.getElementById("mouth");
  const pupilL   = mascot.querySelector("#eyeLeft .owl-pupil");
  const pupilR   = mascot.querySelector("#eyeRight .owl-pupil");
  const glintL   = mascot.querySelector("#eyeLeft .owl-glint");
  const glintR   = mascot.querySelector("#eyeRight .owl-glint");
  const mascotGlow = document.getElementById("mascotGlow");

  const RING_CIRCUMFERENCE = 2 * Math.PI * 70; // r=70

  /* ============================================================
     Mood / expression presets
     ============================================================ */
  const BROW_L = {
    neutral:   "M60 84 Q76 76 92 86",
    happy:     "M58 88 Q76 74 94 88",
    excellent: "M58 90 Q76 72 94 90",
    sad:       "M58 78 Q76 88 94 82",
  };
  const BROW_R = {
    neutral:   "M108 86 Q124 76 140 84",
    happy:     "M106 88 Q124 74 142 88",
    excellent: "M106 90 Q124 72 142 90",
    sad:       "M106 82 Q124 88 142 78",
  };
  const MOUTH = {
    neutral:   "M90 146 Q100 152 110 146",
    happy:     "M88 144 Q100 158 112 144",
    excellent: "M86 142 Q100 162 114 142",
    sad:       "M90 152 Q100 142 110 152",
  };

  const QUOTES = {
    empty:     "กรอกคะแนนวิชาแรกได้เลย ฮูก ๆ",
    excellent: "สุดยอดไปเลย! เกรดเฉลี่ยระดับเกียรตินิยม 🎓",
    happy:     "เก่งมาก ทำได้ดีเลยนะ!",
    neutral:   "ก็ยังพอไหวอยู่นะ สู้ ๆ อีกนิด",
    sad:       "ยังพอมีเวลาปรับปรุงนะ อย่าเพิ่งท้อ",
  };

  let moodTimer = null;

  function setMood(mood) {
    mascot.classList.remove("mood-neutral", "mood-happy", "mood-sad", "mood-excellent");
    mascot.classList.add(`mood-${mood}`);
    browL.setAttribute("d", BROW_L[mood]);
    browR.setAttribute("d", BROW_R[mood]);
    mouth.setAttribute("d", MOUTH[mood]);

    const glowColors = {
      neutral: "#f0b859",
      happy: "#f0b859",
      excellent: "#5fd4c4",
      sad: "#e2718f",
    };
    mascotGlow.style.background = `radial-gradient(circle, ${glowColors[mood]}33 0%, transparent 70%)`;

    mascotQuoteEl.style.opacity = 0;
    clearTimeout(moodTimer);
    moodTimer = setTimeout(() => {
      mascotQuoteEl.textContent = QUOTES[mood] ?? QUOTES.neutral;
      mascotQuoteEl.style.opacity = 1;
    }, 180);
  }

  function moodForGpa(gpa, hasRows) {
    if (!hasRows) return "neutral";
    if (gpa >= 3.5) return "excellent";
    if (gpa >= 3.0) return "happy";
    if (gpa >= 2.0) return "neutral";
    return "sad";
  }

  /* Eyes follow the GPA ring a little, just for charm */
  function nudgeEyes(gpa) {
    const t = Math.max(0, Math.min(1, gpa / 4));
    const dx = (t - 0.5) * 6;
    pupilL.style.transform = `translate(${dx}px, 0)`;
    pupilR.style.transform = `translate(${dx}px, 0)`;
    glintL.style.transform = `translate(${dx}px, 0)`;
    glintR.style.transform = `translate(${dx}px, 0)`;
  }

  /* ============================================================
     Row management
     ============================================================ */
  function addRow(prefill) {
    const frag = rowTemplate.content.cloneNode(true);
    const row = frag.querySelector(".subject-row");

    const nameInput   = row.querySelector(".input-name");
    const scoreInput  = row.querySelector(".input-score");
    const creditInput = row.querySelector(".input-credit");
    const delBtn      = row.querySelector(".btn-del");

    if (prefill) {
      nameInput.value = prefill.name ?? "";
      scoreInput.value = prefill.score ?? "";
      creditInput.value = prefill.credit ?? "";
    }

    [nameInput, scoreInput, creditInput].forEach((el) => {
      el.addEventListener("input", recalc);
    });

    delBtn.addEventListener("click", () => {
      row.classList.add("row-remove");
      row.addEventListener("animationend", () => {
        row.remove();
        recalc();
      }, { once: true });
    });

    listEl.appendChild(row);
    recalc();
    return row;
  }

  function updateRowBadge(row) {
    const score = parseFloat(row.querySelector(".input-score").value);
    const badge = row.querySelector(".grade-badge");
    const g = gradeFor(score);

    badge.classList.remove(
      "grade-pending", "grade-A", "grade-Bp", "grade-B",
      "grade-Cp", "grade-C", "grade-Dp", "grade-D", "grade-F"
    );

    if (!g) {
      badge.classList.add("grade-pending");
      badge.textContent = "—";
      return;
    }
    badge.classList.add(g.css);
    badge.textContent = g.letter;
    badge.classList.remove("just-set");
    // restart animation
    void badge.offsetWidth;
    badge.classList.add("just-set");
  }

  /* ============================================================
     Recalculate GPA + summary + mascot
     ============================================================ */
  function recalc() {
    const rows = Array.from(listEl.querySelectorAll(".subject-row"));

    emptyState.hidden = rows.length !== 0;

    let weightedSum = 0;
    let totalCredits = 0;
    let gradedSubjects = 0;

    rows.forEach((row) => {
      updateRowBadge(row);

      const score = parseFloat(row.querySelector(".input-score").value);
      const credit = parseFloat(row.querySelector(".input-credit").value);
      const g = gradeFor(score);

      if (g && !Number.isNaN(credit) && credit > 0) {
        weightedSum += g.point * credit;
        totalCredits += credit;
        gradedSubjects += 1;
      }
    });

    const gpa = totalCredits > 0 ? weightedSum / totalCredits : 0;

    // Animate GPA number count-up
    animateNumber(gpaNumberEl, gpa);

    // Animate ring
    const ratio = Math.max(0, Math.min(1, gpa / 4));
    const offset = RING_CIRCUMFERENCE * (1 - ratio);
    gpaRingFg.style.strokeDasharray = String(RING_CIRCUMFERENCE);
    gpaRingFg.style.strokeDashoffset = String(offset);
    gpaRingFg.style.stroke =
      gpa >= 3.5 ? "var(--teal)" : gpa >= 2.0 ? "var(--gold)" : "var(--rose)";

    totalCreditsEl.textContent = totalCredits % 1 === 0 ? totalCredits : totalCredits.toFixed(1);
    totalSubjectsEl.textContent = String(rows.length);

    const mood = moodForGpa(gpa, gradedSubjects > 0);
    setMood(mood);
    nudgeEyes(gpa);
  }

  /* Small ease-out count-up animation for the GPA number */
  let numberAnimFrame = null;
  function animateNumber(el, target) {
    const start = parseFloat(el.dataset.value || "0");
    const duration = 500;
    const t0 = performance.now();

    cancelAnimationFrame(numberAnimFrame);
    function step(now) {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = start + (target - start) * eased;
      el.textContent = val.toFixed(2);
      if (p < 1) {
        numberAnimFrame = requestAnimationFrame(step);
      } else {
        el.dataset.value = String(target);
      }
    }
    numberAnimFrame = requestAnimationFrame(step);
  }

  /* ============================================================
     Init
     ============================================================ */
  addBtn.addEventListener("click", () => addRow());

  // Seed with a couple of example rows so the page feels alive
  addRow({ name: "คณิตศาสตร์", score: 78, credit: 3 });
  addRow({ name: "ภาษาอังกฤษ", score: 88, credit: 2 });

  setMood("neutral");
  recalc();
})();
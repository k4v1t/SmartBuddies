// =============================================================
//  SmartBuddies - shared code used by every page
//  Settings you might want to change are at the top.
// =============================================================

const SB = (() => {
  // ---------- SETTINGS ----------
  const PASSWORD = "SmartBuddies";      // not case-sensitive, so "smartbuddies" works too
  const POINTS_LOST = 5;           // for a wrong answer
  const DAILY_GOAL = 100;
  const YEARS = { KS1: [1, 2], KS2: [3, 4, 5, 6] };
  const SUBJECTS = {
    maths:   { name: "Maths",   emoji: "🔢" },
    science: { name: "Science", emoji: "🔬" },
  };
  // points = what you get for a right answer at that level
  const LEVELS = {
    easy:   { name: "Easy",   emoji: "🌟",       colour: "var(--green)",  points: 8 },
    medium: { name: "Medium", emoji: "🌟🌟",     colour: "var(--orange)", points: 10 },
    hard:   { name: "Hard",   emoji: "🌟🌟🌟",   colour: "var(--pink)",   points: 12 },
  };
  const QUESTIONS_PER_ROUND = 10;

  // ---------- SAVING (in this browser only) ----------
  const STORE_KEY = "smartbuddies";

  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; }
    catch { return {}; }
  }
  function save(data) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch { /* storage off */ }
  }
  function get(name) { return load()[name]; }
  function set(name, value) { const d = load(); d[name] = value; save(d); }

  function today() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  // ---------- PASSWORD ----------
  function unlock(attempt) {
    const ok = attempt.trim().toLowerCase() === PASSWORD.toLowerCase();
    if (ok) { try { sessionStorage.setItem("sb-unlocked", "yes"); } catch {} }
    return ok;
  }
  function isUnlocked() {
    try { return sessionStorage.getItem("sb-unlocked") === "yes"; } catch { return true; }
  }
  // Put this at the top of every page except the password page.
  function requireUnlock() {
    if (!isUnlocked()) window.location.replace("index.html");
  }

  // ---------- POINTS ----------
  // Every time points change we write down: day, subject, year, points.
  // Right answers add points, wrong answers take points away (can go below 0).
  function addPoints(subject, year, points, level) {
    const d = load();
    d.log = d.log || [];
    d.log.push({ day: today(), subject, year, level, points });
    save(d);
    updatePointsCorner();
    return points;
  }
  function log() { return load().log || []; }
  function sum(entries) { return entries.reduce((t, e) => t + e.points, 0); }
  function todayPoints() { return sum(log().filter((e) => e.day === today())); }
  function totalPoints() { return sum(log()); }

  // ---------- MARK ROBOT ----------
  const MARK_SVG = `
  <svg class="mark-svg" viewBox="0 0 120 140" role="img" aria-label="Mark Robot">
    <defs>
      <filter id="mark-glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="2.2" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
    <!-- antenna -->
    <line x1="60" y1="20" x2="60" y2="8" stroke="#2b2d3f" stroke-width="4" stroke-linecap="round"/>
    <circle class="mark-bulb" cx="60" cy="7" r="6" fill="#6fb6ff"/>
    <!-- arms -->
    <rect class="mark-arm-l" x="15" y="90" width="13" height="28" rx="6.5" fill="#ffc928" stroke="#d99a00" stroke-width="3"/>
    <rect class="mark-arm-r" x="92" y="90" width="13" height="28" rx="6.5" fill="#ffc928" stroke="#d99a00" stroke-width="3"/>
    <!-- feet -->
    <rect x="35" y="122" width="20" height="13" rx="6" fill="#2b2d3f"/>
    <rect x="65" y="122" width="20" height="13" rx="6" fill="#2b2d3f"/>
    <!-- body -->
    <rect x="50" y="80" width="20" height="8" fill="#2b2d3f"/>
    <rect x="29" y="86" width="62" height="40" rx="16" fill="#ffc928" stroke="#d99a00" stroke-width="3.5"/>
    <rect x="45" y="96" width="30" height="15" rx="6" fill="#1b1d2e"/>
    <circle class="mark-heart" cx="60" cy="103.5" r="4" fill="#6fb6ff" filter="url(#mark-glow)"/>
    <!-- head -->
    <rect x="12" y="18" width="96" height="64" rx="30" fill="#ffc928" stroke="#d99a00" stroke-width="3.5"/>
    <ellipse cx="36" cy="26" rx="12" ry="4" fill="#fff" opacity="0.45"/>
    <!-- screen face -->
    <rect x="23" y="30" width="74" height="42" rx="19" fill="#1b1d2e"/>
    <g class="mark-eyes" filter="url(#mark-glow)">
      <rect x="38" y="38" width="13" height="21" rx="6.5" fill="#6fb6ff"/>
      <rect x="69" y="38" width="13" height="21" rx="6.5" fill="#6fb6ff"/>
    </g>
    <path d="M52 64 Q60 68.5 68 64" stroke="#6fb6ff" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;

  // Makes Mark appear inside an element, with a speech bubble.
  function mountMark(el, words, size = "medium") {
    el.classList.add("mark", `mark-${size}`);
    el.innerHTML = `${MARK_SVG}<div class="bubble" aria-live="polite"></div>`;
    if (words) markSay(el, words);
  }
  function markSay(el, words) {
    const bubble = el.querySelector(".bubble");
    bubble.textContent = words;
    el.classList.remove("talking");
    void el.offsetWidth; // restart the wiggle animation
    el.classList.add("talking");
  }

  // ---------- HEADER + POINTS CORNER ----------
  function renderHeader({ back, showPoints = true } = {}) {
    const header = document.createElement("header");
    header.className = "top-bar";
    header.innerHTML = `
      ${back ? `<a class="back-btn" href="${back}">⬅ Back</a>` : `<span></span>`}
      <a class="logo" href="keystage.html">Smart<span>Buddies</span></a>
      ${showPoints ? `<a class="points-corner" href="points.html" title="See my points"></a>` : `<span></span>`}`;
    document.body.prepend(header);
    updatePointsCorner();
  }
  function updatePointsCorner() {
    const box = document.querySelector(".points-corner");
    if (!box) return;
    const pts = todayPoints();
    const left = Math.max(DAILY_GOAL - pts, 0);
    box.innerHTML = `
      <svg class="pc-star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="#fff" stroke="#e8a800" stroke-width="1.6" stroke-linejoin="round"/></svg>
      <span class="pc-text">
        <strong>${pts} points today</strong>
        <small>${left > 0 ? `${left} more for today's goal` : "Daily goal done! 🎉"}</small>
      </span>`;
  }

  return {
    POINTS_LOST, DAILY_GOAL, YEARS, SUBJECTS, LEVELS, QUESTIONS_PER_ROUND,
    get, set, today, unlock, requireUnlock,
    addPoints, log, sum, todayPoints, totalPoints,
    mountMark, markSay, renderHeader, updatePointsCorner,
  };
})();

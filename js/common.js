// =============================================================
//  SmartBuddies - shared code used by every page
//  Settings you might want to change are at the top.
// =============================================================

const SB = (() => {
  // ---------- SETTINGS ----------
  const PASSWORD = "SmartBuddies";      // not case-sensitive, so "smartbuddies" works too
  const POINTS_PER_QUESTION = 10;  // for a right answer
  const POINTS_LOST = 5;           // for a wrong answer
  const DAILY_GOAL = 100;
  const YEARS = { KS1: [1, 2], KS2: [3, 4, 5, 6] };
  const SUBJECTS = {
    maths:   { name: "Maths",   emoji: "🔢" },
    science: { name: "Science", emoji: "🔬" },
  };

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
  // Points can go down, but never below 0 for a subject on one day.
  // Returns how many points were really added (or taken away).
  function addPoints(subject, year, points) {
    const d = load();
    d.log = d.log || [];
    const day = today();
    const soFar = sum(d.log.filter((e) => e.day === day && e.subject === subject));
    const change = Math.max(points, -soFar);
    if (change !== 0) {
      d.log.push({ day, subject, year, points: change });
      save(d);
    }
    updatePointsCorner();
    return change;
  }
  function log() { return load().log || []; }
  function sum(entries) { return entries.reduce((t, e) => t + e.points, 0); }
  function todayPoints() { return sum(log().filter((e) => e.day === today())); }
  function totalPoints() { return sum(log()); }

  // ---------- MARK ROBOT ----------
  const MARK_SVG = `
  <svg class="mark-svg" viewBox="0 0 120 140" role="img" aria-label="Mark Robot">
    <line x1="60" y1="24" x2="60" y2="10" stroke="#3a5bd9" stroke-width="4" stroke-linecap="round"/>
    <circle class="mark-bulb" cx="60" cy="9" r="7" fill="#ffd23f"/>
    <rect x="13" y="42" width="10" height="20" rx="5" fill="#3a5bd9"/>
    <rect x="97" y="42" width="10" height="20" rx="5" fill="#3a5bd9"/>
    <rect x="22" y="24" width="76" height="58" rx="18" fill="#8fd3ff" stroke="#3a5bd9" stroke-width="4"/>
    <rect x="32" y="35" width="56" height="35" rx="12" fill="#1f2a5c"/>
    <g class="mark-eyes">
      <circle cx="47" cy="50" r="6" fill="#7dffb3"/>
      <circle cx="73" cy="50" r="6" fill="#7dffb3"/>
    </g>
    <path d="M48 61 Q60 69 72 61" stroke="#7dffb3" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <rect x="55" y="82" width="10" height="8" fill="#3a5bd9"/>
    <rect class="mark-arm-l" x="14" y="94" width="14" height="30" rx="7" fill="#8fd3ff" stroke="#3a5bd9" stroke-width="3"/>
    <rect class="mark-arm-r" x="92" y="94" width="14" height="30" rx="7" fill="#8fd3ff" stroke="#3a5bd9" stroke-width="3"/>
    <rect x="28" y="88" width="64" height="46" rx="14" fill="#ff8fab" stroke="#e0567f" stroke-width="4"/>
    <circle class="mark-heart" cx="60" cy="108" r="8" fill="#ffd23f" stroke="#e8a800" stroke-width="3"/>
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
    POINTS_PER_QUESTION, POINTS_LOST, DAILY_GOAL, YEARS, SUBJECTS,
    get, set, today, unlock, requireUnlock,
    addPoints, log, sum, todayPoints, totalPoints,
    mountMark, markSay, renderHeader, updatePointsCorner,
  };
})();

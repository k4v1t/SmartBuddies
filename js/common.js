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
  // (Named passwordEntered so it can't clash with the robot unlock checks below.)
  function passwordEntered() {
    // If the browser blocks storage completely, let them in rather than trapping them on the password page.
    try { return sessionStorage.getItem("sb-unlocked") === "yes"; } catch { return true; }
  }
  // Put this at the top of every page except the password page.
  function requireUnlock() {
    if (!passwordEntered()) window.location.replace("index.html");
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
    if (points > 0) celebrate(checkUnlocks());
    return points;
  }
  function log() { return load().log || []; }
  function sum(entries) { return entries.reduce((t, e) => t + e.points, 0); }
  function todayPoints() { return sum(log().filter((e) => e.day === today())); }
  function totalPoints() { return sum(log()); }

  // ---------- ROBOT BUDDY ----------
  // Every child can build their own robot on robot.html. Mark is the default.
  // "swatch" is what the little colour circle looks like in the workshop.
  const ROBOT_PARTS = {
    colour: {
      yellow: { name: "Sunny yellow", fill: "#ffc928", stroke: "#d99a00" },
      blue:   { name: "Sky blue",     fill: "#7cc4ff", stroke: "#2f7fd1" },
      pink:   { name: "Bubblegum",    fill: "#ff9ec4", stroke: "#e0568f" },
      green:  { name: "Leafy green",  fill: "#7fe0a0", stroke: "#2f9e5e" },
      purple: { name: "Grape",        fill: "#b79cff", stroke: "#7a52e0" },
      orange: { name: "Tangerine",    fill: "#ffab5c", stroke: "#e07a1f" },
      silver: { name: "Silver",       fill: "#d5dbe5", stroke: "#8a94a6" },
      gold:   { name: "Shiny gold",   fill: "GOLD",    stroke: "#b8860b", swatch: "linear-gradient(135deg, #fff6b0, #ffcc00 50%, #c99700)" },
    },
    eyes: {
      oval:   { name: "Oval",   emoji: "⬮" },
      round:  { name: "Round",  emoji: "●" },
      hearts: { name: "Hearts", emoji: "♥" },
      stars:  { name: "Stars",  emoji: "★" },
      happy:  { name: "Happy",  emoji: "^^" },
    },
    glow: {
      blue:    { name: "Blue",    colour: "#6fb6ff" },
      green:   { name: "Green",   colour: "#6dffb0" },
      pink:    { name: "Pink",    colour: "#ff8fd0" },
      orange:  { name: "Orange",  colour: "#ffb35c" },
      rainbow: { name: "Rainbow", colour: "RAINBOW", swatch: "linear-gradient(90deg, #ff5d5d, #ffb35c, #ffe066, #6dffb0, #6fb6ff, #b79cff)" },
    },
    head: {
      antenna: { name: "Antenna",    emoji: "📡" },
      bow:     { name: "Bow",        emoji: "🎀" },
      cap:     { name: "Cap",        emoji: "🧢" },
      crown:   { name: "Crown",      emoji: "👑" },
      tophat:  { name: "Top hat",    emoji: "🎩" },
      party:   { name: "Party hat",  emoji: "🥳" },
      wizard:  { name: "Wizard hat", emoji: "🧙" },
      none:    { name: "Nothing",    emoji: "🚫" },
    },
    // Extras can be worn together (pick as many as you like)
    extras: {
      sunglasses: { name: "Sunglasses",         emoji: "😎" },
      cape:       { name: "Superhero cape",     emoji: "🦸" },
      sparkles:   { name: "Superstar sparkles", emoji: "🌟" },
      dance:      { name: "Victory dance",      emoji: "💃" },
    },
  };
  const PART_LABELS = { colour: "colour", eyes: "eyes", glow: "eye glow", head: "head", extras: "extra" };
  const DEFAULT_ROBOT = { name: "Mark", colour: "yellow", eyes: "oval", glow: "blue", head: "antenna", extras: [] };

  // ---------- UNLOCKS ----------
  // Anything not listed here is unlocked from the start.
  // points   = your best ever total points
  // goalDays = days you reached the daily goal (100 points in one day)
  // Once something is unlocked it stays unlocked forever.
  const UNLOCKS = [
    { part: "colour", value: "pink",       points: 50 },
    { part: "eyes",   value: "happy",      points: 50 },
    { part: "head",   value: "bow",        points: 100 },
    { part: "glow",   value: "pink",       points: 100 },
    { part: "colour", value: "green",      points: 200 },
    { part: "head",   value: "cap",        points: 200 },
    { part: "eyes",   value: "hearts",     points: 300 },
    { part: "glow",   value: "orange",     points: 300 },
    { part: "colour", value: "purple",     points: 400 },
    { part: "head",   value: "crown",      points: 400 },
    { part: "eyes",   value: "stars",      points: 500 },
    { part: "head",   value: "tophat",     points: 500 },
    { part: "colour", value: "orange",     points: 750 },
    { part: "colour", value: "silver",     points: 750 },
    { part: "colour", value: "gold",       points: 1000 },
    { part: "glow",   value: "rainbow",    points: 1500 },
    { part: "head",   value: "wizard",     points: 2000 },
    { part: "extras", value: "dance",      points: 3000 },
    { part: "extras", value: "sunglasses", goalDays: 3 },
    { part: "extras", value: "cape",       goalDays: 7 },
    { part: "head",   value: "party",      goalDays: 14 },
    { part: "extras", value: "sparkles",   goalDays: 30 },
  ];
  const keyOf = (part, value) => `${part}.${value}`;

  // Best ever total, and how many days reached the daily goal (at any moment that day).
  function progress() {
    let running = 0, best = 0;
    const dayTotals = {}, goalDays = new Set();
    for (const e of log()) {
      running += e.points;
      best = Math.max(best, running);
      dayTotals[e.day] = (dayTotals[e.day] || 0) + e.points;
      if (dayTotals[e.day] >= DAILY_GOAL) goalDays.add(e.day);
    }
    return { best, goalDays: goalDays.size };
  }
  function unlockRule(part, value) { return UNLOCKS.find((u) => u.part === part && u.value === value); }
  function isUnlocked(part, value) {
    return !unlockRule(part, value) || (load().unlocked || []).includes(keyOf(part, value));
  }
  function needs(rule) { return rule.points ? `${rule.points} points` : `${rule.goalDays} goal days`; }

  // Unlock anything newly earned. Returns the new unlocks (for the celebration).
  function checkUnlocks() {
    const { best, goalDays } = progress();
    const d = load();
    d.unlocked = d.unlocked || [];
    const fresh = UNLOCKS.filter((u) =>
      !d.unlocked.includes(keyOf(u.part, u.value)) &&
      ((u.points && best >= u.points) || (u.goalDays && goalDays >= u.goalDays)));
    if (fresh.length) {
      d.unlocked.push(...fresh.map((u) => keyOf(u.part, u.value)));
      save(d);
    }
    return fresh;
  }

  function optionIcon(part, value) {
    const opt = ROBOT_PARTS[part][value];
    if (part === "colour") return `<span class="swatch" style="background:${opt.swatch || opt.fill}"></span>`;
    if (part === "glow") return `<span class="swatch" style="background:${opt.swatch || opt.colour}"></span>`;
    return `<span class="icon">${opt.emoji}</span>`;
  }

  // The celebration pop-up
  function celebrate(items) {
    if (!items.length) return;
    const box = document.createElement("div");
    box.className = "unlock-overlay";
    box.innerHTML = `
      <div class="unlock-card" role="dialog" aria-label="New unlock">
        <div class="unlock-burst">🎉</div>
        <h2>${items.length === 1 ? "New unlock!" : `${items.length} new unlocks!`}</h2>
        <ul class="unlock-list">
          ${items.slice(0, 6).map((u) => `<li>${optionIcon(u.part, u.value)} <strong>${ROBOT_PARTS[u.part][u.value].name}</strong>
            <small>(${PART_LABELS[u.part]} · ${needs(u)})</small></li>`).join("")}
          ${items.length > 6 ? `<li>✨ <strong>...and ${items.length - 6} more!</strong> <small>See them all on your points page.</small></li>` : ""}
        </ul>
        <div class="quiz-buttons">
          <button class="btn go" data-close>Awesome!</button>
          <a class="btn secondary" href="robot.html" style="text-decoration:none">Try it on 🤖</a>
        </div>
      </div>`;
    box.querySelector("[data-close]").addEventListener("click", () => box.remove());
    box.addEventListener("click", (e) => { if (e.target === box) box.remove(); });
    document.body.appendChild(box);
  }

  // Names: letters, numbers, spaces and - only, up to 12 characters.
  function cleanName(name) {
    const cleaned = String(name || "").replace(/[^\p{L}\p{N} \-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 12);
    return cleaned || DEFAULT_ROBOT.name;
  }
  function getRobot() {
    const saved = get("robot") || {};
    const robot = { ...DEFAULT_ROBOT, ...saved };
    for (const part of ["colour", "eyes", "glow", "head"]) {
      if (!ROBOT_PARTS[part][robot[part]]) robot[part] = DEFAULT_ROBOT[part];
    }
    robot.extras = (Array.isArray(robot.extras) ? robot.extras : []).filter((x) => ROBOT_PARTS.extras[x]);
    robot.name = cleanName(robot.name);
    return robot;
  }
  function saveRobot(robot) { set("robot", { ...getRobot(), ...robot, name: cleanName(robot.name) }); }
  function hasRobot() { return !!get("robot"); }
  function robotName() { return getRobot().name; }

  let svgCount = 0;
  function robotSVG(robot = getRobot()) {
    const id = `robot-${++svgCount}`;
    const c = { ...ROBOT_PARTS.colour[robot.colour] };
    if (c.fill === "GOLD") c.fill = `url(#${id}-gold)`;
    let glow = ROBOT_PARTS.glow[robot.glow].colour;
    if (glow === "RAINBOW") glow = `url(#${id}-rainbow)`;
    const dark = "#2b2d3f";
    const has = (x) => robot.extras.includes(x);

    function eye(cx, cy) {
      switch (robot.eyes) {
        case "round":  return `<circle cx="${cx}" cy="${cy}" r="7.5" fill="${glow}"/>`;
        case "hearts": return `<path d="M${cx} ${cy + 7} C${cx - 11} ${cy - 1} ${cx - 7} ${cy - 10} ${cx} ${cy - 4} C${cx + 7} ${cy - 10} ${cx + 11} ${cy - 1} ${cx} ${cy + 7} Z" fill="${glow}"/>`;
        case "stars": {
          const pts = [];
          for (let i = 0; i < 10; i++) {
            const r = i % 2 ? 3.6 : 9, a = Math.PI / 5 * i - Math.PI / 2;
            pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
          }
          return `<polygon points="${pts.join(" ")}" fill="${glow}"/>`;
        }
        case "happy":  return `<path d="M${cx - 7} ${cy + 3} Q${cx} ${cy - 8} ${cx + 7} ${cy + 3}" stroke="${glow}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
        default:       return `<rect x="${cx - 6.5}" y="${cy - 10.5}" width="13" height="21" rx="6.5" fill="${glow}"/>`;
      }
    }

    const star4 = (x, y, r, delay) =>
      `<path class="sparkle" style="animation-delay:${delay}s" d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z" fill="#ffd23f"/>`;

    const heads = {
      antenna: `<line x1="60" y1="20" x2="60" y2="8" stroke="${dark}" stroke-width="4" stroke-linecap="round"/>
                <circle class="mark-bulb" cx="60" cy="7" r="6" fill="${glow}"/>`,
      bow: `<path d="M60 16 L42 6 L44 26 Z M60 16 L78 6 L76 26 Z" fill="#ff4f81" stroke="#c9285a" stroke-width="2.5" stroke-linejoin="round"/>
            <circle cx="60" cy="16" r="6" fill="#ff4f81" stroke="#c9285a" stroke-width="2.5"/>`,
      crown: `<path d="M38 22 L36 2 L48 12 L60 -2 L72 12 L84 2 L82 22 Z" fill="#ffd23f" stroke="#c28a00" stroke-width="2.5" stroke-linejoin="round"/>
              <circle cx="60" cy="13" r="3" fill="#ff4f81"/>`,
      cap: `<path d="M26 26 Q60 -10 94 26 Z" fill="#3a5bd9" stroke="#26409e" stroke-width="2.5" stroke-linejoin="round"/>
            <rect x="80" y="20" width="32" height="7" rx="3.5" fill="#26409e"/>
            <circle cx="60" cy="8" r="3" fill="#26409e"/>`,
      tophat: `<rect x="40" y="-8" width="40" height="26" rx="3" fill="#23264a"/>
               <rect x="40" y="10" width="40" height="5" fill="#e0567f"/>
               <rect x="30" y="16" width="60" height="7" rx="3.5" fill="#23264a"/>`,
      party: `<path d="M42 22 L60 -12 L78 22 Z" fill="#3ccf91" stroke="#23935f" stroke-width="2.5" stroke-linejoin="round"/>
              <path d="M51 5 L69 5 M47 13 L73 13" stroke="#ffd23f" stroke-width="4" stroke-linecap="round"/>
              <circle cx="60" cy="-13" r="5" fill="#ff4f81"/>`,
      wizard: `<path d="M34 22 L64 -14 L62 -4 L86 22 Z" fill="#5b3cc4" stroke="#3a2490" stroke-width="2.5" stroke-linejoin="round"/>
               <ellipse cx="60" cy="22" rx="34" ry="5" fill="#3a2490"/>
               ${star4(52, 8, 4, 0)}${star4(66, 0, 3, 0)}${star4(70, 14, 3.5, 0)}`,
      none: "",
    };

    return `
  <svg class="mark-svg" viewBox="0 -16 120 156" role="img" aria-label="${robot.name}, your robot buddy">
    <defs>
      <filter id="${id}-glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="2.2" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <linearGradient id="${id}-gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#fff6b0"/><stop offset="0.45" stop-color="#ffcc00"/><stop offset="1" stop-color="#c99700"/>
      </linearGradient>
      <linearGradient id="${id}-rainbow" x1="30" y1="0" x2="90" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#ff5d5d"/><stop offset="0.25" stop-color="#ffb35c"/><stop offset="0.45" stop-color="#ffe066"/>
        <stop offset="0.65" stop-color="#6dffb0"/><stop offset="0.82" stop-color="#6fb6ff"/><stop offset="1" stop-color="#b79cff"/>
      </linearGradient>
    </defs>
    ${has("cape") ? `<path d="M31 88 Q14 118 18 138 L102 138 Q106 118 89 88 Z" fill="#e0303f" stroke="#a01c28" stroke-width="3" stroke-linejoin="round"/>` : ""}
    ${robot.head === "antenna" ? heads.antenna : ""}
    <rect class="mark-arm-l" x="15" y="90" width="13" height="28" rx="6.5" fill="${c.fill}" stroke="${c.stroke}" stroke-width="3"/>
    <rect class="mark-arm-r" x="92" y="90" width="13" height="28" rx="6.5" fill="${c.fill}" stroke="${c.stroke}" stroke-width="3"/>
    <rect x="35" y="122" width="20" height="13" rx="6" fill="${dark}"/>
    <rect x="65" y="122" width="20" height="13" rx="6" fill="${dark}"/>
    <rect x="50" y="80" width="20" height="8" fill="${dark}"/>
    <rect x="29" y="86" width="62" height="40" rx="16" fill="${c.fill}" stroke="${c.stroke}" stroke-width="3.5"/>
    <rect x="45" y="96" width="30" height="15" rx="6" fill="#1b1d2e"/>
    <circle class="mark-heart" cx="60" cy="103.5" r="4" fill="${glow}" filter="url(#${id}-glow)"/>
    <rect x="12" y="18" width="96" height="64" rx="30" fill="${c.fill}" stroke="${c.stroke}" stroke-width="3.5"/>
    <ellipse cx="36" cy="26" rx="12" ry="4" fill="#fff" opacity="0.45"/>
    <rect x="23" y="30" width="74" height="42" rx="19" fill="#1b1d2e"/>
    <g class="mark-eyes" filter="url(#${id}-glow)">${eye(44.5, 48.5)}${eye(75.5, 48.5)}</g>
    <path d="M52 64 Q60 68.5 68 64" stroke="${glow}" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${has("sunglasses") ? `<g>
      <rect x="31" y="38" width="26" height="18" rx="7" fill="#0d0d14" stroke="#4a4a5a" stroke-width="2"/>
      <rect x="63" y="38" width="26" height="18" rx="7" fill="#0d0d14" stroke="#4a4a5a" stroke-width="2"/>
      <path d="M57 44 L63 44" stroke="#4a4a5a" stroke-width="3"/>
      <path d="M36 43 L44 43 M68 43 L76 43" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.6"/></g>` : ""}
    ${robot.head !== "antenna" ? heads[robot.head] : ""}
    ${has("sparkles") ? star4(6, 30, 6, 0) + star4(112, 50, 5, 0.5) + star4(4, 104, 5, 1) + star4(114, 112, 6, 0.3) + star4(100, 0, 4, 0.8) + star4(18, -6, 4, 1.2) : ""}
  </svg>`;
  }

  // If the robot has the Victory dance, it dances (used when you get one right).
  function robotCelebrate(el) {
    if (!getRobot().extras.includes("dance") || !el) return;
    el.classList.remove("dance");
    void el.offsetWidth;
    el.classList.add("dance");
    setTimeout(() => el.classList.remove("dance"), 1200);
  }

  // Makes the child's robot appear inside an element, with a speech bubble.
  function mountMark(el, words, size = "medium", robot) {
    el.classList.add("mark", `mark-${size}`);
    el.innerHTML = `${robotSVG(robot)}<div class="bubble" aria-live="polite"></div>`;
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
      <span class="top-right">
        <a class="robot-btn" href="robot.html" title="Change my robot">🤖 <span>My robot</span></a>
        ${showPoints ? `<a class="points-corner" href="points.html" title="See my points"></a>` : ""}
      </span>`;
    document.body.prepend(header);
    updatePointsCorner();
    celebrate(checkUnlocks());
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

  // ---------- DISCLAIMER (bottom of every page) ----------
  const DISCLAIMER = "SmartBuddies is a family project, made just for fun. " +
    "It is not official educational software and hasn't been checked by teachers or experts, " +
    "so some questions or answers might have mistakes. Always check with your teacher if you're not sure!";
  document.addEventListener("DOMContentLoaded", () => {
    const footer = document.createElement("footer");
    footer.className = "site-footer";
    footer.textContent = "💛 " + DISCLAIMER + " ";
    const link = document.createElement("a");
    link.href = "privacy.html";
    link.textContent = "What we store";
    footer.appendChild(link);
    document.body.appendChild(footer);
  });

  return {
    DISCLAIMER,
    POINTS_LOST, DAILY_GOAL, YEARS, SUBJECTS, LEVELS, QUESTIONS_PER_ROUND,
    get, set, today, unlock, requireUnlock,
    addPoints, log, sum, todayPoints, totalPoints,
    mountMark, markSay, renderHeader, updatePointsCorner,
    ROBOT_PARTS, PART_LABELS, DEFAULT_ROBOT, getRobot, saveRobot, hasRobot, robotName, robotSVG, cleanName,
    UNLOCKS, progress, unlockRule, isUnlocked, needs, checkUnlocks, celebrate, optionIcon, robotCelebrate,
  };
})();

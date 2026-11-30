// Christmas season (proposal, 30 Nov). A light layer over the app: fairy lights and a short sparkle on Home,
// a star burst on Shared, a Christmas Memory, and (for subscribers) Christmas app icons and a theme.
// The real app turns it on 1 Dec – 6 Jan. This build keeps it off until a reviewer picks a look (see UX.md).

const SEASON_KEY = "teatime.season"; // "summer" | "snow" | "" — kept apart from the session so presets don't reset it
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function seasonLook() {
  try { return localStorage.getItem(SEASON_KEY) || ""; } catch { return ""; }
}
function setSeasonLook(look) {
  try { look ? localStorage.setItem(SEASON_KEY, look) : localStorage.removeItem(SEASON_KEY); } catch { /* private mode */ }
}
function seasonOn() { return !!seasonLook(); }

/* ---------- The TeaTime emblem, and the four Christmas versions ---------- */

const EMBLEM_PATHS = [
  ["M42.35 90.97C25.97 92.95 11.69 86.25 10.46 76.02 9.22 65.78 21.5 55.88 37.88 53.9 54.26 51.92 68.54 58.62 69.77 68.86 71.01 79.1 58.73 89 42.35 90.97Z", [126.9, 63.9, 15.8, 12.8], [0, .516, .852]],
  ["M50.09 46.45C34.92 39.97 19.33 42.41 15.28 51.89 11.24 61.37 20.25 74.31 35.43 80.79 50.6 87.27 66.18 84.83 70.23 75.35 74.28 65.87 65.26 52.93 50.09 46.45Z", [82.9, 92.6, -.15, 105.5], [.005, .303, .885]],
  ["M28.57 56.87C35.58 75.38 50.64 86.84 62.21 82.46 73.79 78.07 77.48 59.51 70.47 41 63.46 22.48 48.4 11.03 36.82 15.41 25.25 19.79 21.56 38.35 28.57 56.87Z", [31.5, -34.5, 108.3, 88.6], [0, .371, .858]],
  ["M43.85 40.64C36.07 58.85 39 77.55 50.38 82.41 61.76 87.27 77.28 76.45 85.06 58.24 92.83 40.03 89.91 21.33 78.53 16.47 67.15 11.61 51.62 22.44 43.85 40.64Z", [90.5, -17.1, 79.6, 104.7], [0, .514, .922]],
];
const EMBLEM_DOT = "M93.28 75.16C91.27 77.73 87.55 78.18 84.99 76.16 82.42 74.15 81.97 70.43 83.98 67.87 86 65.3 89.71 64.85 92.28 66.87 94.85 68.88 95.3 72.6 93.28 75.16Z";
let svgSeq = 0;

// The emblem in a 108 × 108 box. `dot: false` leaves out the small dot (the Star version puts a star there).
function emblem({ dot = true } = {}) {
  const id = `em${++svgSeq}`;
  const grads = EMBLEM_PATHS.map(([, [x1, y1, x2, y2], [a, b, c]], i) =>
    `<linearGradient id="${id}g${i}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" gradientUnits="userSpaceOnUse"><stop offset="${a}" stop-color="#6100A5"/><stop offset="${b}" stop-color="#D20661" stop-opacity=".6"/><stop offset="${c}" stop-color="#F2B53B"/></linearGradient>`).join("");
  const dotGrad = `<linearGradient id="${id}gd" x1="105" y1="59.5" x2="79.4" y2="75.7" gradientUnits="userSpaceOnUse"><stop offset=".26" stop-color="#6100A5"/><stop offset=".72" stop-color="#D20661" stop-opacity=".6"/><stop offset="1" stop-color="#F2B53B"/></linearGradient>`;
  return `<defs>${grads}${dotGrad}</defs>${EMBLEM_PATHS.map(([d], i) => `<path d="${d}" fill="url(#${id}g${i})"/>`).join("")}${dot ? `<path d="${EMBLEM_DOT}" fill="url(#${id}gd)"/>` : ""}`;
}

function starPath(cx, cy, outer, inner, points = 5) {
  let d = "";
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = (Math.PI / points) * i - Math.PI / 2;
    d += `${i ? "L" : "M"}${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  }
  return d + "Z";
}

// Each icon is drawn on a 120 × 120 rounded tile, like the home-screen icon.
const ICONS = {
  classic: { name: "Classic", art: () => `<rect width="120" height="120" rx="27" fill="#fff"/><g transform="translate(6 6)">${emblem()}</g>` },
  star: {
    name: "Star",
    art: () => `<rect width="120" height="120" rx="27" fill="#fff"/><g transform="translate(4 8)">${emblem({ dot: false })}
      <path d="${starPath(90, 70, 14, 6)}" fill="#F2B53B" stroke="#E09A12" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="${starPath(101, 50, 4.5, 1.6, 4)}" fill="#F2B53B"/><path d="${starPath(78, 91, 3.5, 1.3, 4)}" fill="#F2B53B"/></g>`,
  },
  hat: {
    name: "Santa hat",
    art: () => `<rect width="120" height="120" rx="27" fill="#fff"/><g transform="translate(2 14) scale(.92)">${emblem()}
      <g transform="rotate(16 80 20)">
        <path d="M60 22C62 6 76 -6 92 -4 100 -3 106 4 108 12 101 7 94 8 90 14L96 22Z" fill="#D7263D"/>
        <rect x="56" y="17" width="44" height="12" rx="6" fill="#fff" stroke="#E7E1EA" stroke-width="1.5"/>
        <circle cx="108" cy="13" r="6.5" fill="#fff" stroke="#E7E1EA" stroke-width="1.5"/>
      </g></g>`,
  },
  holly: {
    name: "Holly",
    art: () => `<rect width="120" height="120" rx="27" fill="#fff"/><g transform="translate(14 -1) scale(.96)">${emblem()}</g>
      <g transform="translate(36 92) scale(1.4) translate(-26 -97)">
      <path d="M8 98C11 92 9 88 14 86 17 89 21 87 24 89 23 94 27 97 25 101 20 100 17 104 13 102 13 99 9 100 8 98Z" fill="#1F7A4D"/>
      <path d="M22 104C26 99 30 101 32 96 36 97 38 93 42 95 41 100 44 103 41 106 37 105 33 109 30 106 28 103 24 106 22 104Z" fill="#2E9B62"/>
      <circle cx="22" cy="95" r="4.6" fill="#D7263D"/><circle cx="29" cy="99" r="4.6" fill="#E63950"/><circle cx="21" cy="103" r="4.2" fill="#C21D33"/></g>`,
  },
  bauble: {
    name: "Bauble",
    art: () => `<rect width="120" height="120" rx="27" fill="#12402F"/>
      <circle cx="60" cy="70" r="40" fill="#fff"/>
      <rect x="51" y="24" width="18" height="10" rx="2.5" fill="#F2B53B"/>
      <circle cx="60" cy="18" r="6" fill="none" stroke="#F2B53B" stroke-width="3"/>
      <g transform="translate(29.5 41) scale(.56)">${emblem()}</g>`,
  },
};
const CHRISTMAS_ICONS = ["star", "hat", "holly", "bauble"];
const iconSvg = (key, label = "") => `<svg viewBox="0 0 120 120" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} xmlns="http://www.w3.org/2000/svg">${(ICONS[key] || ICONS.classic).art()}</svg>`;
// The festive mark for everyone on Home: the Star emblem on its own, no tile.
const festiveMark = () => `<svg viewBox="0 0 108 108" aria-hidden="true">${emblem({ dot: false })}<path d="${starPath(89, 71, 15, 6.5)}" fill="#F2B53B"/></svg>`;

/* ---------- Fairy lights and falling sparkles / snow ---------- */

const BULBS = {
  summer: ["#F2B53B", "#EC4899", "#FFE7A8", "#A974FF"],
  snow: ["#F4FBFF", "#9FD3FF", "#F2B53B", "#C9B3FF"],
};

// Two swags of wire across the top, a bulb every so often, hanging just below the wire.
function lightsSvg(look) {
  const W = 375, colours = BULBS[look] || BULBS.summer;
  const swags = [[0, 6, 94, 30, 188, 8], [188, 8, 282, 30, 375, 6]];
  const q = (p0, c, p1, t) => (1 - t) ** 2 * p0 + 2 * (1 - t) * t * c + t * t * p1;
  let bulbs = "", n = 0;
  swags.forEach(([x0, y0, cx, cy, x1, y1]) => {
    [0.1, 0.27, 0.44, 0.61, 0.78, 0.95].forEach((t) => {
      const x = q(x0, cx, x1, t), y = q(y0, cy, y1, t);
      const c = colours[n % colours.length];
      bulbs += `<g class="bulb" style="--i:${n}"><rect x="${(x - 2).toFixed(1)}" y="${(y - 1).toFixed(1)}" width="4" height="4" rx="1" fill="#3b3346"/><ellipse cx="${x.toFixed(1)}" cy="${(y + 7).toFixed(1)}" rx="4" ry="5.5" fill="${c}" style="color:${c}"/></g>`;
      n++;
    });
  });
  return `<svg class="season-lights" viewBox="0 0 ${W} 44" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="M0 6Q94 30 188 8Q282 30 375 6" fill="none" stroke="#3b3346" stroke-width="1.6"/>${bulbs}</svg>`;
}

// Falls once (about 10 seconds), then stops. Nothing when the phone asks for less motion.
function fallingLayer(look) {
  if (reduceMotion()) return "";
  const count = 20;
  let html = "";
  for (let i = 0; i < count; i++) {
    const left = ((i * 37) % 100) + (i % 3) * 1.5;
    const delay = ((i * 0.53) % 3.2).toFixed(2);
    const dur = (7 + ((i * 1.7) % 3.5)).toFixed(2);
    const size = look === "snow" ? 5 + (i % 4) * 2 : 9 + (i % 3) * 3;
    html += `<span class="fall" style="left:${left}%;--size:${size}px;--delay:${delay}s;--dur:${dur}s;--sway:${(i % 2 ? 1 : -1) * (10 + (i % 4) * 6)}px"></span>`;
  }
  return `<div class="season-fall is-${look}" aria-hidden="true">${html}</div>`;
}

function paintHomeSeason(screen) {
  const look = seasonLook();
  let layer = screen.querySelector("[data-season-layer]");
  if (!look) { layer?.remove(); screen.querySelector("[data-season-mark]").hidden = true; return; }
  if (!layer) {
    layer = document.createElement("div");
    layer.className = "season-layer";
    layer.dataset.seasonLayer = "";
    screen.querySelector(".home-header").before(layer);
  }
  layer.innerHTML = lightsSvg(look) + fallingLayer(look);
  const mark = screen.querySelector("[data-season-mark]");
  mark.innerHTML = festiveMark();
  mark.hidden = false;
}

// Gold stars burst out of the tick once when a moment is shared.
function paintSharedBurst(screen) {
  screen.querySelector("[data-season-burst]")?.remove();
  if (!seasonOn() || reduceMotion()) return;
  const n = 12;
  const burst = document.createElement("span");
  burst.className = `season-burst is-${seasonLook()}`;
  burst.dataset.seasonBurst = "";
  burst.setAttribute("aria-hidden", "true");
  burst.innerHTML = Array.from({ length: n }, (_, i) =>
    `<span style="--a:${(360 / n) * i + (i % 2) * 9}deg;--d:${70 + (i % 3) * 22}px;--s:${0.7 + (i % 3) * 0.25};--delay:${(i % 4) * 40}ms"><svg viewBox="0 0 24 24"><path d="${starPath(12, 12, 11, 4.6)}"/></svg></span>`).join("");
  screen.querySelector(".shared-check").after(burst);
}

/* ---------- Profile, the icon picker and the theme ---------- */

const hasPlan = () => !!loadSession().subscribed;
const chosenIcon = () => loadSession().appIcon || "classic";
const themeOn = () => seasonOn() && loadSession().xmasTheme === true;

function syncBody() {
  const look = seasonLook();
  if (look) document.body.dataset.season = look; else delete document.body.dataset.season;
  if (themeOn()) document.body.dataset.theme = "xmas"; else delete document.body.dataset.theme;
  document.querySelectorAll("[data-season-only]").forEach((el) => { el.hidden = !look; });
  // Notifications carry the app icon the person chose.
  const push = document.querySelector(".push-icon");
  if (push) {
    const icon = chosenIcon();
    push.classList.toggle("is-custom", icon !== "classic");
    push.innerHTML = icon === "classic" ? `<img src="assets/push-logo.svg" alt="">` : iconSvg(icon);
  }
}

function paintProfileSeason(screen) {
  const count = screen.querySelector("[data-memories-count]");
  if (count) count.textContent = seasonOn() ? "3" : "2";
  const icon = screen.querySelector("[data-season-card-icon]");
  if (icon) icon.innerHTML = iconSvg(chosenIcon() === "classic" ? "star" : chosenIcon());
  const sub = screen.querySelector("[data-season-card-sub]");
  if (sub) sub.textContent = hasPlan() ? `Icon: ${ICONS[chosenIcon()].name} · Theme: ${themeOn() ? "Christmas" : "Classic"}` : "Included with TeaTime Family";
}

function paintIconPicker(screen) {
  const plan = hasPlan();
  const current = chosenIcon();
  screen.querySelector("[data-icon-grid]").innerHTML = ["classic", ...CHRISTMAS_ICONS].map((key) => {
    const locked = key !== "classic" && !plan;
    return `<button class="icon-choice" type="button" role="radio" aria-checked="${key === current}" data-icon-choice="${key}">
      <span class="icon-tile">${iconSvg(key)}${locked ? `<span class="icon-lock"><span class="lock-icon is-small" aria-hidden="true"></span></span>` : ""}</span>
      <span class="icon-name">${ICONS[key].name}${locked ? '<span class="sr-only">, needs TeaTime Family</span>' : ""}</span>
    </button>`;
  }).join("");
  const xmas = themeOn();
  screen.querySelector("[data-theme-cards]").innerHTML = [
    { key: "classic", name: "Classic", sub: "Violet to pink", on: !xmas },
    { key: "xmas", name: "Christmas", sub: "Gold and deep green", on: xmas },
  ].map((t) => `<button class="theme-card is-${t.key}" type="button" role="radio" aria-checked="${t.on}" data-theme-choice="${t.key}">
      <span class="theme-swatch" aria-hidden="true"><span></span><span></span><span></span></span>
      <span class="theme-text"><span class="theme-name">${t.name}${t.key === "xmas" && !plan ? ' <span class="lock-icon is-small" aria-hidden="true"></span><span class="sr-only">, needs TeaTime Family</span>' : ""}</span><span class="row-sub">${t.sub}</span></span>
    </button>`).join("");
  screen.querySelector("[data-season-plan]").hidden = plan;
  screen.querySelectorAll("[data-icon-alert]").forEach((el) => { el.hidden = true; });
}

function toPaywall() {
  saveSession({ paywallFrom: "app-icon" });
  go("f4");
}

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-icon-choice], [data-theme-choice], [data-icon-alert-ok]");
  if (!el) return;
  const screen = el.closest('[data-screen="app-icon"]');
  if (el.dataset.iconChoice) {
    const key = el.dataset.iconChoice;
    if (key === chosenIcon()) return;
    if (key !== "classic" && !hasPlan()) return toPaywall();
    saveSession({ appIcon: key });
    paintIconPicker(screen);
    syncBody();
    // The phone always confirms an icon change with its own message.
    screen.querySelectorAll("[data-icon-alert]").forEach((a) => { a.hidden = false; });
    screen.querySelector("[data-icon-alert-ok]").focus();
  } else if (el.dataset.themeChoice) {
    const on = el.dataset.themeChoice === "xmas";
    if (on === themeOn()) return;
    if (on && !hasPlan()) return toPaywall();
    saveSession({ xmasTheme: on });
    syncBody();
    paintIconPicker(screen);
    toast(on ? "Christmas theme on. It goes back to classic after 6 January." : "Classic theme on.");
  } else if (el.hasAttribute("data-icon-alert-ok")) {
    screen.querySelectorAll("[data-icon-alert]").forEach((a) => { a.hidden = true; });
    screen.querySelector(`[data-icon-choice="${chosenIcon()}"]`)?.focus();
  }
});

/* ---------- Routes, the Christmas Memory and the review links ---------- */

ROUTES.push("g4", "app-icon");
SECTION_OF.g4 = "story";

const XMAS_PHOTOS = ["dinner", "roses", "birthday", "newborn", "drawing", "dog", "beach", "trophy"];
const XMAS_CAPTIONS = { dinner: "Christmas lunch", roses: "Lights on the tree", birthday: "Opening presents", newborn: "Baby’s first Christmas", drawing: "Cards from the kids", dog: "Biscuit’s new ball", beach: "Boxing Day at the beach", trophy: "Backyard cricket champions" };
// An Event Memory made from the family's Christmas Day and Boxing Day photos (arrives quietly on 26 Dec).
STORIES.g4 = {
  title: "Christmas 2026",
  sub: "25 – 26 December · 12 photos",
  count: 12,
  photo: (i) => XMAS_PHOTOS[i % XMAS_PHOTOS.length],
  chip: (i) => (i < 8 ? "Christmas Day" : "Boxing Day"),
  caption: (i, p) => `${XMAS_CAPTIONS[p]} · ${i < 8 ? 25 : 26} December 2026`,
};

// Review links: pick a look (fills in "uploaded everything, TV on" if nothing is set up yet), then Home.
const withFamily = () => { if (!families().length) PRESETS["p-bulk"](); };
ENTRY["xmas-summer"] = () => { setSeasonLook("summer"); withFamily(); return "home"; };
ENTRY["xmas-snow"] = () => { setSeasonLook("snow"); withFamily(); return "home"; };
ENTRY["xmas-off"] = () => { setSeasonLook(""); withFamily(); return "home"; };
ENTRY["xmas-shared"] = () => {
  if (!seasonOn()) setSeasonLook("summer");
  if (!families().length) PRESETS["p-own"]();
  saveSession({ lastShared: { photos: ["birthday", "beach"], caption: "" } });
  return "shared";
};

// Decorate the screen render() just drew.
const wrapEnter = (id, after) => {
  const before = ENTER[id];
  ENTER[id] = (route, screen) => { before?.(route, screen); after(route, screen); };
};
wrapEnter("home", (_, screen) => paintHomeSeason(screen));
wrapEnter("shared", (_, screen) => paintSharedBurst(screen));
wrapEnter("profile", (_, screen) => paintProfileSeason(screen));
wrapEnter("app-icon", (_, screen) => paintIconPicker(screen));
wrapEnter("f4", (_, screen) => {
  const forIcons = loadSession().paywallFrom === "app-icon";
  screen.querySelector("#f4-title").textContent = forIcons ? "Unlock the Christmas icon and theme" : "You’ve used your 3 free uploads";
  screen.querySelector("#f4-title").nextElementSibling.textContent = forIcons ? "Plus everything in TeaTime Family." : "Keep sending — every upload, every TV, everyone in the family.";
});

window.addEventListener("hashchange", syncBody);
document.addEventListener("DOMContentLoaded", syncBody);

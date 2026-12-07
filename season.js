// Christmas season (proposal, 30 Nov). A light layer over the app: fairy lights and a short sparkle on Home,
// a star burst on Shared, a Christmas Memory, and (for subscribers) Christmas app icons and a theme.
// The real app turns it on 1 Dec – 6 Jan. This build keeps it off until a reviewer picks a look (see UX.md).

// Hidden for now (7 Dec, May): no lights, sparkles, star burst, Christmas Memory, Christmas icons or theme,
// and no Christmas links in the menu, whatever was picked before. Set to false to bring it all back as it was.
const CHRISTMAS_HIDDEN = true;

const SEASON_KEY = "teatime.season"; // "summer" | "snow" | "" — kept apart from the session so presets don't reset it
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function seasonLook() {
  if (CHRISTMAS_HIDDEN) return "";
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
function emblem({ dot = true, gold = false } = {}) {
  const id = `em${++svgSeq}`;
  if (gold) {
    // One gold gradient for every petal; the overlaps show through as deeper gold.
    return `<defs><linearGradient id="${id}au" x1="12" y1="14" x2="92" y2="92" gradientUnits="userSpaceOnUse"><stop stop-color="#FFEDB8"/><stop offset=".5" stop-color="#F2B53B"/><stop offset="1" stop-color="#B8781C"/></linearGradient></defs>${EMBLEM_PATHS.map(([d]) => `<path d="${d}" fill="url(#${id}au)" fill-opacity=".78"/>`).join("")}${dot ? `<path d="${EMBLEM_DOT}" fill="url(#${id}au)"/>` : ""}`;
  }
  const grads = EMBLEM_PATHS.map(([, [x1, y1, x2, y2], [a, b, c]], i) =>
    `<linearGradient id="${id}g${i}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" gradientUnits="userSpaceOnUse"><stop offset="${a}" stop-color="#6100A5"/><stop offset="${b}" stop-color="#D20661" stop-opacity=".6"/><stop offset="${c}" stop-color="#F2B53B"/></linearGradient>`).join("");
  const dotGrad = `<linearGradient id="${id}gd" x1="105" y1="59.5" x2="79.4" y2="75.7" gradientUnits="userSpaceOnUse"><stop offset=".26" stop-color="#6100A5"/><stop offset=".72" stop-color="#D20661" stop-opacity=".6"/><stop offset="1" stop-color="#F2B53B"/></linearGradient>`;
  return `<defs>${grads}${dotGrad}</defs>${EMBLEM_PATHS.map(([d], i) => `<path d="${d}" fill="url(#${id}g${i})"/>`).join("")}${dot ? `<path d="${EMBLEM_DOT}" fill="url(#${id}gd)"/>` : ""}`;
}

// The emblem's outline in one solid colour: drawn under the see-through petals so antlers and ears tuck behind cleanly.
const emblemBacking = (fill) => EMBLEM_PATHS.map(([d]) => `<path d="${d}" fill="${fill}"/>`).join("");

function starPath(cx, cy, outer, inner, points = 5) {
  let d = "";
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = (Math.PI / points) * i - Math.PI / 2;
    d += `${i ? "L" : "M"}${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  }
  return d + "Z";
}

// The Santa hat (brim centre at 63, 48) and the red bow (knot at 58, 37), shared by the festive icons.
const SANTA_HAT = `<path d="M34 46C36 24 54 10 72 12 86 13 98 24 104 40L92 46Z" fill="#D7263D"/>
        <path d="M72 12C86 13 98 24 104 40L96 44C93 30 86 19 72 12Z" fill="#B01A2E"/>
        ${[36, 45, 54, 63, 72, 81, 90].map((x, i) => `<circle cx="${x}" cy="${47 + (i % 2) * 1.4}" r="${i % 2 ? 6.6 : 7.4}" fill="#fff"/>`).join("")}
        <rect x="34" y="44" width="58" height="9" rx="4.5" fill="#fff"/>
        <circle cx="106" cy="44" r="8" fill="#fff"/><circle cx="108" cy="47" r="4" fill="#E7E1EA" opacity=".7"/>`;
const RED_BOW = `<path d="M57 38L46 56L52 54L54 60L60 40Z" fill="#B01A2E"/><path d="M59 38L70 56L64 54L62 60L56 40Z" fill="#C21D33"/>
      <path d="M58 37C46 24 30 28 34 39 37 47 50 44 58 37Z" fill="#D7263D"/><path d="M58 37C70 24 86 28 82 39 79 47 66 44 58 37Z" fill="#D7263D"/>
      <path d="M58 37C48 31 38 31 38 37" stroke="#B01A2E" stroke-width="1.6" fill="none"/><path d="M58 37C68 31 78 31 78 37" stroke="#B01A2E" stroke-width="1.6" fill="none"/>
      <circle cx="58" cy="37.5" r="4.6" fill="#B01A2E"/>`;

// A pine sprig: a stem with needles both sides, pointing along `angle` (degrees, 0 = right).
function sprig(x, y, angle, len, colour) {
  let d = `M0 0L${len} 0`;
  for (let t = 3; t < len - 1; t += 2.1) {
    const n = 6.5 - (t / len) * 3.5;
    d += `M${t} 0L${t + n * .9} ${-n * .75}M${t} 0L${t + n * .9} ${n * .75}`;
  }
  return `<path d="${d}" transform="translate(${x} ${y}) rotate(${angle})" stroke="${colour}" stroke-width="1.1" stroke-linecap="round" fill="none"/>`;
}

const HOLLY = `<path d="M8 98C11 92 9 88 14 86 17 89 21 87 24 89 23 94 27 97 25 101 20 100 17 104 13 102 13 99 9 100 8 98Z" fill="#1F7A4D"/>
      <path d="M22 104C26 99 30 101 32 96 36 97 38 93 42 95 41 100 44 103 41 106 37 105 33 109 30 106 28 103 24 106 22 104Z" fill="#2E9B62"/>
      <circle cx="22" cy="95" r="4.6" fill="#D7263D"/><circle cx="29" cy="99" r="4.6" fill="#E63950"/><circle cx="21" cy="103" r="4.2" fill="#C21D33"/>`;

// Every icon puts the logo exactly where the real TeaTime app icon has it (measured from the phone home screen,
// 1 Dec): petals from 11 to 104 across and 16 to 101 down on the 120 tile. Decorations only use the free corners.
const LOGO_AT = "translate(.5 1) scale(1.09)";
// A white backing under the see-through petals keeps the logo's own colours on any tile colour, and hides
// anything drawn behind it. The outline is the logo's own, so nothing around it changes.
function logo({ gold = false, backing = !gold } = {}) {
  return `<g transform="${LOGO_AT}">${backing ? emblemBacking("#fff") + `<path d="${EMBLEM_DOT}" fill="#fff"/>` : ""}${emblem({ gold })}</g>`;
}
const tile = (fill) => `<rect width="120" height="120" rx="27" fill="${fill}"/>`;
const vGrad = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const sparkle = (x, y, r, fill = "#F2B53B") => `<path d="${starPath(x, y, r, r * .32, 4)}" fill="${fill}"/>`;
const GOLD_BOW = RED_BOW.replace(/#D7263D/g, "#F2B53B").replace(/#B01A2E/g, "#C98A1E").replace(/#C21D33/g, "#DDA032");

// A string of fairy lights along a quadratic swag from (x0, y0) through control (cx, cy) to (x1, y1).
function lightString(x0, y0, cx, cy, x1, y1, n, colours) {
  let bulbs = "";
  for (let k = 0; k < n; k++) {
    const t = (k + .5) / n, x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1, c = colours[k % colours.length];
    bulbs += `<circle cx="${x.toFixed(1)}" cy="${(y + 3.4).toFixed(1)}" r="4.6" fill="${c}" opacity=".3"/><ellipse cx="${x.toFixed(1)}" cy="${(y + 3.4).toFixed(1)}" rx="2.2" ry="3" fill="${c}"/>`;
  }
  return `<path d="M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}" stroke="#3A3046" stroke-width="1" fill="none"/>${bulbs}`;
}

// Each icon is drawn on a 120 × 120 rounded tile, like the home-screen icon.
const ICONS = {
  classic: { name: "Classic", art: () => tile("#fff") + logo() },

  /* Festive set (30 Nov, from the client's references): decorations around the logo, which keeps its shape. */
  santa: {
    name: "Santa",
    art: () => `${tile("#fff")}${logo()}
      <g transform="translate(85 21) rotate(20) scale(.5) translate(-63 -48)">${SANTA_HAT}</g>`,
  },
  reindeer: {
    name: "Reindeer",
    art: () => `${tile("#fff")}
      <g stroke="#A0622D" stroke-width="3.2" stroke-linecap="round" fill="none">
        <path d="M39 26L30 12L26 3M30 12L17 9M28 8L35 2"/><path d="M88 27L96 13L100 4M96 13L109 10M98 9L91 3"/></g>
      <ellipse cx="24" cy="38" rx="9" ry="4.4" transform="rotate(-30 24 38)" fill="#A0622D"/><ellipse cx="23" cy="38" rx="5.4" ry="2.3" transform="rotate(-30 23 38)" fill="#F6B8C8"/>
      <ellipse cx="105" cy="40" rx="9" ry="4.4" transform="rotate(30 105 40)" fill="#A0622D"/><ellipse cx="106" cy="40" rx="5.4" ry="2.3" transform="rotate(30 106 40)" fill="#F6B8C8"/>
      ${logo()}`,
  },
  ornament: {
    name: "Ornament",
    art: () => { const u = ++svgSeq; return `<defs>${vGrad(`or${u}`, "#2E1F45", "#170F22")}</defs>${tile(`url(#or${u})`)}
      <path d="M63 0V14" stroke="#F2B53B" stroke-width="1.1"/>
      <circle cx="63" cy="17" r="3.4" fill="none" stroke="#F2B53B" stroke-width="2"/>
      ${logo()}
      <rect x="57" y="20" width="12" height="7" rx="2" fill="#F2B53B"/><rect x="57" y="24" width="12" height="1.4" fill="#B8781C" opacity=".5"/>
      <g transform="translate(63 27) scale(.4) translate(-58 -37)">${RED_BOW}</g>
      <g transform="translate(103 104) rotate(-15) scale(.78) translate(-26 -97)">${HOLLY}</g>
      ${sparkle(16, 24, 4, "#FFE7A8")}${sparkle(108, 22, 3, "#FFE7A8")}${sparkle(14, 106, 3, "#FFE7A8")}`; },
  },
  garland: {
    name: "Pine garland",
    art: () => {
      const u = ++svgSeq;
      const GREENS = ["#1F6B44", "#2E8A57", "#3FA36A"];
      const corner = (cx, cy, base, n, len) => Array.from({ length: n }, (_, k) =>
        sprig(cx, cy, base + (90 / (n - 1)) * k, len - (k % 2) * 6, GREENS[k % 3])).join("");
      const sprigs = corner(-6, -6, -4, 8, 44) + corner(126, 126, 176, 8, 44) + corner(126, -6, 92, 6, 36) + corner(-6, 126, 268, 6, 32);
      const cone = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 -9C6 -7 7.5 1 0 9.5C-7.5 1 -6 -7 0 -9Z" fill="#8A5530"/>${[-5, -1.5, 2, 5.5].map((dy, i) => `<path d="M${-5 + i * .8} ${dy}L0 ${dy + 2.6}L${5 - i * .8} ${dy}" stroke="#4E2C14" stroke-width="1.1" stroke-linejoin="round" fill="none"/>`).join("")}</g>`;
      return `<defs><radialGradient id="rd${u}" cx=".5" cy=".5" r=".7"><stop stop-color="#B8243A"/><stop offset="1" stop-color="#6A0F1E"/></radialGradient></defs>
        ${tile(`url(#rd${u})`)}${sprigs}${cone(20, 22, -40)}${cone(104, 104, 140)}
        ${sparkle(54, 7, 3, "#FFD77A")}${sparkle(76, 9, 2.4, "#FFD77A")}${sparkle(8, 62, 2.6, "#FFD77A")}${sparkle(112, 60, 2.6, "#FFD77A")}${sparkle(64, 112, 3, "#FFD77A")}${sparkle(112, 88, 2.2, "#FFD77A")}
        ${logo()}`;
    },
  },

  /* Modern set (1 Dec): bolder tiles and the logo at full size. */
  midnight: {
    name: "Midnight",
    art: () => { const u = ++svgSeq; return `<defs>${vGrad(`mn${u}`, "#2B1650", "#0E0C12")}
        <radialGradient id="mg${u}" cx=".5" cy=".5" r=".5"><stop stop-color="#EC4899" stop-opacity=".55"/><stop offset=".6" stop-color="#8A3FFC" stop-opacity=".18"/><stop offset="1" stop-color="#8A3FFC" stop-opacity="0"/></radialGradient></defs>
      ${tile(`url(#mn${u})`)}<circle cx="58" cy="60" r="62" fill="url(#mg${u})"/>
      ${[[12, 22, 1.2], [26, 9, .9], [9, 44, .8], [106, 10, 1], [113, 34, .8], [12, 106, 1], [26, 114, .8], [110, 100, 1], [96, 112, .8], [56, 6, .8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".85"/>`).join("")}
      ${sparkle(102, 24, 5.5, "#FFE7A8")}${sparkle(20, 34, 3, "#FFE7A8")}
      ${logo()}`; },
  },
  gold: {
    name: "Gold",
    art: () => { const u = ++svgSeq; return `<defs><linearGradient id="gd${u}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#1A5A41"/><stop offset="1" stop-color="#0A2A1E"/></linearGradient></defs>
      ${tile(`url(#gd${u})`)}${logo({ gold: true })}
      ${sparkle(104, 22, 6, "#FFE7A8")}${sparkle(16, 106, 3.5, "#F2B53B")}${sparkle(16, 30, 2.6, "#F2B53B")}`; },
  },
  wreath: {
    name: "Petal wreath",
    art: () => {
      const u = ++svgSeq;
      // A ring of petals in the brand gradient behind the logo: it shows in the corners and gaps, like a wreath.
      const petals = Array.from({ length: 22 }, (_, k) => {
        const a = k * (360 / 22), r = (a * Math.PI) / 180;
        const x = 60 + 50 * Math.sin(r), y = 60 - 50 * Math.cos(r);
        return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="4.2" ry="9.5" transform="rotate(${a + 62} ${x.toFixed(1)} ${y.toFixed(1)})" fill="url(#wr${u})" fill-opacity=".85"/>`;
      }).join("");
      return `<defs>${vGrad(`wb${u}`, "#1D1230", "#0E0C12")}
        <linearGradient id="wr${u}" x1="8" y1="8" x2="112" y2="112" gradientUnits="userSpaceOnUse"><stop stop-color="#8A3FFC"/><stop offset=".5" stop-color="#EC4899"/><stop offset="1" stop-color="#F2B53B"/></linearGradient></defs>
        ${tile(`url(#wb${u})`)}${petals}${logo()}`;
    },
  },
  lights: {
    name: "Fairy lights",
    art: () => { const u = ++svgSeq; const C = ["#F2B53B", "#EC4899", "#FFF4D6", "#A66BFF"]; return `<defs>${vGrad(`fl${u}`, "#1D1230", "#0E0C12")}</defs>
      ${tile(`url(#fl${u})`)}${logo()}
      ${lightString(-4, 5, 30, 24, 63, 9, 5, C)}${lightString(63, 9, 95, 24, 124, 5, 5, C.slice(2).concat(C.slice(0, 2)))}
      ${lightString(-4, 106, 40, 124, 124, 104, 8, C)}`; },
  },
  gift: {
    name: "Gift",
    art: () => { const u = ++svgSeq; return `<defs><linearGradient id="gb${u}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#8A3FFC"/><stop offset="1" stop-color="#EC4899"/></linearGradient></defs>
      ${tile(`url(#gb${u})`)}
      <rect x="57" y="0" width="12" height="120" fill="#F2B53B"/><rect x="0" y="56" width="120" height="12" fill="#F2B53B"/>
      ${logo()}
      <g transform="translate(63 12) scale(.55) translate(-58 -37)">${GOLD_BOW}</g>`; },
  },
  snow: {
    name: "Snowfall",
    art: () => { const u = ++svgSeq; return `<defs>${vGrad(`sb${u}`, "#DCE9FF", "#F6F9FF")}</defs>
      ${tile(`url(#sb${u})`)}
      ${[[14, 18, 2], [30, 7, 1.5], [20, 40, 1.6], [8, 62, 1.3], [104, 9, 1.8], [113, 28, 1.4], [111, 52, 1.6], [52, 5, 1.3], [74, 7, 1.5], [112, 72, 1.2], [10, 86, 1.4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#AFC3E8" stroke-width=".6"/>`).join("")}
      ${logo()}
      <path d="M0 108Q16 101 34 106T70 105T104 103T120 101V120H0Z" fill="#fff"/><path d="M0 108Q16 101 34 106T70 105T104 103T120 101" stroke="#C9DAF5" stroke-width="1" fill="none"/>`; },
  },

  /* Playful set (first round): small touches. */
  star: {
    name: "Star",
    art: () => `${tile("#fff")}${logo()}
      <path d="${starPath(105, 24, 9, 3.8)}" fill="#F2B53B" stroke="#E09A12" stroke-width="1.2" stroke-linejoin="round"/>
      ${sparkle(92, 7, 3)}${sparkle(114, 44, 2.4)}`,
  },
  hat: {
    name: "Santa hat",
    art: () => `${tile("#fff")}${logo()}
      <g transform="translate(40 19) rotate(-16) scale(-.5 .5) translate(-78 -23)">
        <path d="M60 22C62 6 76 -6 92 -4 100 -3 106 4 108 12 101 7 94 8 90 14L96 22Z" fill="#D7263D"/>
        <rect x="56" y="17" width="44" height="12" rx="6" fill="#fff" stroke="#E7E1EA" stroke-width="1.5"/>
        <circle cx="108" cy="13" r="6.5" fill="#fff" stroke="#E7E1EA" stroke-width="1.5"/></g>`,
  },
  holly: {
    name: "Holly",
    art: () => `${tile("#fff")}${logo()}
      <g transform="translate(99 101) rotate(-20) scale(.72) translate(-26 -97)">${HOLLY}</g>`,
  },
  bauble: {
    name: "Bauble",
    art: () => {
      const ball = (x, top, len, r, c) => `<path d="M${x} 0V${top + len}" stroke="#F2B53B" stroke-width="1"/><rect x="${x - 2.6}" y="${top + len}" width="5.2" height="3.4" rx="1" fill="#F2B53B"/>
        <circle cx="${x}" cy="${top + len + 3 + r}" r="${r}" fill="${c}"/><ellipse cx="${x - r * .35}" cy="${top + len + 3 + r * .6}" rx="${r * .3}" ry="${r * .18}" transform="rotate(-35 ${x - r * .35} ${top + len + 3 + r * .6})" fill="#fff" opacity=".6"/>`;
      return `${tile("#12402F")}${ball(17, 0, 22, 6.5, "#D7263D")}${ball(107, 0, 18, 6, "#F2B53B")}${logo()}`;
    },
  },
};
const FESTIVE_ICONS = ["santa", "reindeer", "ornament", "garland"];
const MODERN_ICONS = ["midnight", "gold", "wreath", "lights", "gift", "snow"];
const PLAYFUL_ICONS = ["star", "hat", "holly", "bauble"];
/* Earlier version (30 Nov), kept so the client can compare and choose: each icon placed the logo its own way. */
Object.assign(ICONS, {
  v1_star: {
    name: "Star",
    art: () => `<rect width="120" height="120" rx="27" fill="#fff"/><g transform="translate(4 8)">${emblem({ dot: false })}
      <path d="${starPath(90, 70, 14, 6)}" fill="#F2B53B" stroke="#E09A12" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="${starPath(101, 50, 4.5, 1.6, 4)}" fill="#F2B53B"/><path d="${starPath(78, 91, 3.5, 1.3, 4)}" fill="#F2B53B"/></g>`,
  },
  v1_hat: {
    name: "Santa hat",
    art: () => `<rect width="120" height="120" rx="27" fill="#fff"/><g transform="translate(2 14) scale(.92)">${emblem()}
      <g transform="rotate(16 80 20)">
        <path d="M60 22C62 6 76 -6 92 -4 100 -3 106 4 108 12 101 7 94 8 90 14L96 22Z" fill="#D7263D"/>
        <rect x="56" y="17" width="44" height="12" rx="6" fill="#fff" stroke="#E7E1EA" stroke-width="1.5"/>
        <circle cx="108" cy="13" r="6.5" fill="#fff" stroke="#E7E1EA" stroke-width="1.5"/>
      </g></g>`,
  },
  v1_holly: {
    name: "Holly",
    art: () => `<rect width="120" height="120" rx="27" fill="#fff"/><g transform="translate(14 -1) scale(.96)">${emblem()}</g>
      <g transform="translate(36 92) scale(1.4) translate(-26 -97)">${HOLLY}</g>`,
  },
  v1_bauble: {
    name: "Bauble",
    art: () => `<rect width="120" height="120" rx="27" fill="#12402F"/>
      <circle cx="60" cy="70" r="40" fill="#fff"/>
      <rect x="51" y="24" width="18" height="10" rx="2.5" fill="#F2B53B"/>
      <circle cx="60" cy="18" r="6" fill="none" stroke="#F2B53B" stroke-width="3"/>
      <g transform="translate(29.5 41) scale(.56)">${emblem()}</g>`,
  },
  v1_midnight: {
    name: "Midnight",
    art: () => { const u = ++svgSeq; return `<defs>
        <linearGradient id="mn${u}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2B1650"/><stop offset="1" stop-color="#0E0C12"/></linearGradient>
        <radialGradient id="mg${u}" cx=".5" cy=".5" r=".5"><stop stop-color="#EC4899" stop-opacity=".6"/><stop offset=".6" stop-color="#8A3FFC" stop-opacity=".18"/><stop offset="1" stop-color="#8A3FFC" stop-opacity="0"/></radialGradient></defs>
      <rect width="120" height="120" rx="27" fill="url(#mn${u})"/>
      <circle cx="58" cy="62" r="50" fill="url(#mg${u})"/>
      ${[[18, 22, 1.4], [34, 14, .9], [92, 18, 1.2], [104, 40, .9], [14, 52, .8], [100, 96, 1], [22, 100, 1.1], [80, 106, .8], [70, 12, .8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".85"/>`).join("")}
      <path d="${starPath(96, 26, 6, 1.6, 4)}" fill="#FFE7A8"/>
      <g transform="translate(14 13) scale(.86)">${emblem()}</g>`; },
  },
  v1_gold: {
    name: "Gold",
    art: () => { const u = ++svgSeq; return `<defs><linearGradient id="gd${u}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#1A5A41"/><stop offset="1" stop-color="#0A2A1E"/></linearGradient></defs>
      <rect width="120" height="120" rx="27" fill="url(#gd${u})"/>
      <g transform="translate(9 8) scale(.94)">${emblem({ gold: true })}</g>
      <path d="${starPath(98, 24, 6.5, 1.8, 4)}" fill="#FFE7A8"/><path d="${starPath(22, 98, 4, 1.2, 4)}" fill="#F2B53B" opacity=".8"/>`; },
  },
  v1_wreath: {
    name: "Petal wreath",
    art: () => {
      const u = ++svgSeq;
      const petals = Array.from({ length: 12 }, (_, k) => {
        const a = k * 30, r = (a * Math.PI) / 180;
        const x = 60 + 30 * Math.sin(r), y = 60 - 30 * Math.cos(r);
        return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="8" ry="15.5" transform="rotate(${a + 38} ${x.toFixed(1)} ${y.toFixed(1)})" fill="url(#wr${u})" fill-opacity=".85"/>`;
      }).join("");
      return `<defs><linearGradient id="wb${u}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1D1230"/><stop offset="1" stop-color="#0E0C12"/></linearGradient>
        <linearGradient id="wr${u}" x1="18" y1="18" x2="102" y2="102" gradientUnits="userSpaceOnUse"><stop stop-color="#8A3FFC"/><stop offset=".5" stop-color="#EC4899"/><stop offset="1" stop-color="#F2B53B"/></linearGradient></defs>
        <rect width="120" height="120" rx="27" fill="url(#wb${u})"/>${petals}
        <path d="${starPath(60, 61, 11, 4.6)}" fill="#F2B53B"/>`;
    },
  },
  v1_tree: {
    name: "Petal tree",
    art: () => {
      const u = ++svgSeq;
      // Three soft, petal-like tiers (curved sides, rounded hem), smallest at the top; the overlaps show through.
      const tier = (top, h, w) => `<path d="M60 ${top}C${60 + w * .35} ${top + h * .45} ${60 + w * .75} ${top + h * .8} ${60 + w} ${top + h}Q60 ${top + h * 1.28} ${60 - w} ${top + h}C${60 - w * .75} ${top + h * .8} ${60 - w * .35} ${top + h * .45} 60 ${top}Z" fill="url(#tr${u})" fill-opacity=".88"/>`;
      const tiers = tier(30, 22, 17) + tier(44, 26, 26) + tier(59, 30, 35);
      return `<defs><linearGradient id="tb${u}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1D1230"/><stop offset="1" stop-color="#0E0C12"/></linearGradient>
        <linearGradient id="tr${u}" x1="60" y1="30" x2="60" y2="96" gradientUnits="userSpaceOnUse"><stop stop-color="#F2B53B"/><stop offset=".45" stop-color="#EC4899"/><stop offset="1" stop-color="#8A3FFC"/></linearGradient></defs>
        <rect width="120" height="120" rx="27" fill="url(#tb${u})"/>${tiers}
        <rect x="55.5" y="96" width="9" height="9" rx="2" fill="#F2B53B" opacity=".85"/>
        <path d="${starPath(60, 26, 9, 3.8)}" fill="#F2B53B"/>`;
    },
  },
  v1_gift: {
    name: "Gift",
    art: () => { const u = ++svgSeq; return `<defs><linearGradient id="gb${u}" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#8A3FFC"/><stop offset="1" stop-color="#EC4899"/></linearGradient></defs>
      <rect width="120" height="120" rx="27" fill="#FFF4E6"/>
      <rect x="27" y="58" width="66" height="44" rx="8" fill="url(#gb${u})"/>
      <rect x="22" y="48" width="76" height="15" rx="6" fill="url(#gb${u})"/><rect x="22" y="59" width="76" height="4" fill="#000" opacity=".12"/>
      <rect x="55" y="48" width="10" height="54" fill="#F2B53B"/>
      <g transform="translate(37.5 9) scale(.45)">${emblem()}</g>`; },
  },
  v1_globe: {
    name: "Snow globe",
    art: () => { const u = ++svgSeq; return `<defs>
        <linearGradient id="sb${u}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#E7F0FF"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient>
        <radialGradient id="sg${u}" cx=".4" cy=".35" r=".7"><stop stop-color="#F4F8FF"/><stop offset="1" stop-color="#C9DAF5"/></radialGradient></defs>
      <rect width="120" height="120" rx="27" fill="url(#sb${u})"/>
      <circle cx="60" cy="54" r="35" fill="url(#sg${u})" stroke="#AFC3E8" stroke-width="1.5"/>
      <g transform="translate(32 27) scale(.52)">${emblem()}</g>
      ${[[42, 36, 1.8], [76, 40, 1.5], [50, 70, 1.4], [82, 64, 1.8], [36, 56, 1.3], [66, 30, 1.2], [70, 76, 1.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#AFC3E8" stroke-width=".5"/>`).join("")}
      <path d="M40 34A28 28 0 0 1 58 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>
      <path d="M36 86H84L90 102H30Z" fill="#2B1650"/><rect x="36" y="86" width="48" height="4" fill="#F2B53B"/>`; },
  },
  v1_santa: {
    name: "Santa",
    art: () => { const u = ++svgSeq; return `<defs><linearGradient id="lt${u}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#F1E8FA"/></linearGradient></defs>
      <rect width="120" height="120" rx="27" fill="url(#lt${u})"/>
      <ellipse cx="60" cy="106" rx="30" ry="3.5" fill="#2B1650" opacity=".14"/>
      <g transform="translate(17 30) scale(.8)">${emblem()}</g>
      <g transform="translate(79 46) rotate(22) scale(.64) translate(-63 -48)">${SANTA_HAT}</g>`; },
  },
  v1_reindeer: {
    name: "Reindeer",
    art: () => { const u = ++svgSeq; return `<defs><linearGradient id="lt${u}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#F1E8FA"/></linearGradient></defs>
      <rect width="120" height="120" rx="27" fill="url(#lt${u})"/>
      <ellipse cx="60" cy="108" rx="30" ry="3.5" fill="#2B1650" opacity=".14"/>
      <g stroke="#A0622D" stroke-width="3.6" stroke-linecap="round" fill="none">
        <path d="M47 52L41 30L36 14M41 30L28 25M39 21L45 11"/><path d="M83 52L87 30L92 14M87 30L100 25M89 21L83 11"/></g>
      <ellipse cx="37" cy="54" rx="10" ry="5" transform="rotate(-28 37 54)" fill="#A0622D"/><ellipse cx="36" cy="54" rx="6" ry="2.6" transform="rotate(-28 36 54)" fill="#F6B8C8"/>
      <ellipse cx="94" cy="56" rx="10" ry="5" transform="rotate(28 94 56)" fill="#A0622D"/><ellipse cx="95" cy="56" rx="6" ry="2.6" transform="rotate(28 95 56)" fill="#F6B8C8"/>
      <g transform="translate(19 32) scale(.8)">${emblemBacking("#F7F1FB")}${emblem()}</g>`; },
  },
  v1_ornament: {
    name: "Ornament",
    art: () => { const u = ++svgSeq; return `<defs><linearGradient id="or${u}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#FFF8EC"/><stop offset="1" stop-color="#F6E9F6"/></linearGradient></defs>
      <rect width="120" height="120" rx="27" fill="url(#or${u})"/>
      <path d="M61 0V31" stroke="#D9A02E" stroke-width="1.2"/>
      <circle cx="61" cy="35" r="4.5" fill="none" stroke="#E5A72F" stroke-width="2.4"/>
      <g transform="translate(17 36) scale(.8)">${emblem()}</g>
      <rect x="54" y="39" width="14" height="8" rx="2.2" fill="#F2B53B"/><rect x="54" y="43.5" width="14" height="1.6" fill="#B8781C" opacity=".5"/>
      <g transform="translate(61 46) scale(.5) translate(-58 -37)">${RED_BOW}</g>
      <g transform="translate(30 100) rotate(18) scale(1.05) translate(-26 -97)">${HOLLY}</g>`; },
  },
  v1_garland: {
    name: "Pine garland",
    art: () => {
      const u = ++svgSeq;
      // Branches fan in from the four corners (heavier at top left and bottom right), in three greens.
      const GREENS = ["#1F6B44", "#2E8A57", "#3FA36A"];
      const corner = (cx, cy, base, n, len) => Array.from({ length: n }, (_, k) =>
        sprig(cx, cy, base + (90 / (n - 1)) * k, len - (k % 2) * 6, GREENS[k % 3])).join("");
      const sprigs = corner(-6, -6, -4, 9, 56) + corner(126, 126, 176, 9, 56) + corner(126, -6, 92, 6, 40) + corner(-6, 126, 268, 6, 40)
        + corner(-4, 30, -30, 4, 30) + corner(124, 90, 150, 4, 30);
      const cone = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 -9C6 -7 7.5 1 0 9.5C-7.5 1 -6 -7 0 -9Z" fill="#8A5530"/>${[-5, -1.5, 2, 5.5].map((dy, i) => `<path d="M${-5 + i * .8} ${dy}L0 ${dy + 2.6}L${5 - i * .8} ${dy}" stroke="#4E2C14" stroke-width="1.1" stroke-linejoin="round" fill="none"/>`).join("")}</g>`;
      const sparkles = [[20, 44, 3.4], [100, 30, 4], [96, 82, 3], [28, 92, 3.6], [44, 18, 2.4], [82, 104, 2.6], [14, 70, 2.2], [106, 58, 2.4]]
        .map(([x, y, r]) => `<path d="${starPath(x, y, r, r * .32, 4)}" fill="#FFD77A"/>`).join("");
      const dots = [[36, 30], [86, 22], [104, 44], [16, 56], [32, 104], [74, 112], [108, 96], [58, 10]]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="#FFE7A8"/>`).join("");
      return `<defs><radialGradient id="rd${u}" cx=".5" cy=".5" r=".7"><stop stop-color="#B8243A"/><stop offset="1" stop-color="#6A0F1E"/></radialGradient>
          <radialGradient id="rg${u}" cx=".5" cy=".5" r=".5"><stop stop-color="#FFD77A" stop-opacity=".45"/><stop offset="1" stop-color="#FFD77A" stop-opacity="0"/></radialGradient>
          <clipPath id="rc${u}"><rect width="120" height="120" rx="27"/></clipPath></defs>
        <g clip-path="url(#rc${u})"><rect width="120" height="120" fill="url(#rd${u})"/>
        <circle cx="60" cy="60" r="42" fill="url(#rg${u})"/>${sprigs}${cone(26, 24, -35)}${cone(96, 98, 145)}${sparkles}${dots}</g>
        <rect x="33" y="33" width="54" height="54" rx="15" fill="#fff"/>
        <g transform="translate(37.6 37.6) scale(.43)">${emblem()}</g>`;
    },
  },
});
const EARLIER_FESTIVE = ["v1_santa", "v1_reindeer", "v1_ornament", "v1_garland"];
const EARLIER_MODERN = ["v1_midnight", "v1_gold", "v1_wreath", "v1_tree", "v1_gift", "v1_globe"];
const EARLIER_PLAYFUL = ["v1_star", "v1_hat", "v1_holly", "v1_bauble"];
const CHRISTMAS_ICONS = [...FESTIVE_ICONS, ...MODERN_ICONS, ...PLAYFUL_ICONS, ...EARLIER_FESTIVE, ...EARLIER_MODERN, ...EARLIER_PLAYFUL];
// Every icon is clipped to the rounded tile, the way the phone masks it.
const iconSvg = (key, label = "") => { const c = `tc${++svgSeq}`; return `<svg viewBox="0 0 120 120" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="${c}"><rect width="120" height="120" rx="27"/></clipPath></defs><g clip-path="url(#${c})">${(ICONS[key] || ICONS.classic).art()}</g></svg>`; };

/* ---------- Fairy lights and falling sparkles / snow ---------- */

const BULBS = {
  summer: ["#F2B53B", "#EC4899", "#FFE7A8", "#A974FF"],
  snow: ["#F4FBFF", "#9FD3FF", "#F2B53B", "#C9B3FF"],
};

// A thin string with two swags across the top, small bulbs hanging just below the wire.
// It fits the gap above the title, so nothing on Home moves.
function lightsSvg(look) {
  const W = 375, colours = BULBS[look] || BULBS.summer;
  const swags = [[0, 2, 94, 16, 188, 3], [188, 3, 282, 16, 375, 2]];
  const q = (p0, c, p1, t) => (1 - t) ** 2 * p0 + 2 * (1 - t) * t * c + t * t * p1;
  let bulbs = "", n = 0;
  swags.forEach(([x0, y0, cx, cy, x1, y1]) => {
    [0.07, 0.21, 0.36, 0.5, 0.64, 0.79, 0.93].forEach((t) => {
      const x = q(x0, cx, x1, t), y = q(y0, cy, y1, t);
      const c = colours[n % colours.length];
      bulbs += `<g class="bulb" style="--i:${n}"><rect x="${(x - 1.4).toFixed(1)}" y="${(y - .6).toFixed(1)}" width="2.8" height="2.6" rx=".6" fill="#3b3346"/><ellipse cx="${x.toFixed(1)}" cy="${(y + 4.6).toFixed(1)}" rx="2.6" ry="3.5" fill="${c}" style="color:${c}"/></g>`;
      n++;
    });
  });
  return `<svg class="season-lights" viewBox="0 0 ${W} 20" aria-hidden="true"><path d="M0 2Q94 16 188 3Q282 16 375 2" fill="none" stroke="#4a4156" stroke-width="1"/>${bulbs}</svg>`;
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
  if (!look) { layer?.remove(); return; }
  if (!layer) {
    layer = document.createElement("div");
    layer.className = "season-layer";
    layer.dataset.seasonLayer = "";
    screen.querySelector(".home-header").before(layer);
  }
  layer.innerHTML = lightsSvg(look) + fallingLayer(look);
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
const chosenIcon = () => (CHRISTMAS_HIDDEN ? "classic" : loadSession().appIcon || "classic");
const themeOn = () => seasonOn() && loadSession().xmasTheme === true;

function syncBody() {
  const look = seasonLook();
  if (look) document.body.dataset.season = look; else delete document.body.dataset.season;
  if (themeOn()) document.body.dataset.theme = "xmas"; else delete document.body.dataset.theme;
  document.querySelectorAll("[data-season-only]").forEach((el) => { el.hidden = !look; });
  document.querySelectorAll("[data-christmas]").forEach((el) => { el.hidden = CHRISTMAS_HIDDEN; });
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
  if (icon) icon.innerHTML = iconSvg(chosenIcon() === "classic" ? "santa" : chosenIcon());
  const sub = screen.querySelector("[data-season-card-sub]");
  if (sub) sub.textContent = hasPlan() ? `Icon: ${ICONS[chosenIcon()].name}${chosenIcon().startsWith("v1_") ? " (earlier)" : ""} · Theme: ${themeOn() ? "Christmas" : "Classic"}` : "Included with TeaTime Family";
}

function paintIconPicker(screen) {
  const plan = hasPlan();
  const current = chosenIcon();
  const tile = (key) => {
    const locked = key !== "classic" && !plan;
    return `<button class="icon-choice" type="button" role="radio" aria-checked="${key === current}" data-icon-choice="${key}">
      <span class="icon-tile">${iconSvg(key)}${locked ? `<span class="icon-lock"><span class="lock-icon is-small" aria-hidden="true"></span></span>` : ""}</span>
      <span class="icon-name">${ICONS[key].name}${locked ? '<span class="sr-only">, needs TeaTime Family</span>' : ""}</span>
    </button>`;
  };
  const group = (label, keys) => `<p class="icon-group-label">${label}</p>${keys.map(tile).join("")}`;
  screen.querySelector("[data-icon-grid]").innerHTML =
    tile("classic") + group("Christmas · festive", FESTIVE_ICONS) + group("Christmas · modern", MODERN_ICONS) + group("Christmas · playful", PLAYFUL_ICONS)
    + group("Earlier version · festive", EARLIER_FESTIVE) + group("Earlier version · modern", EARLIER_MODERN) + group("Earlier version · playful", EARLIER_PLAYFUL);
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
// While hidden, every Christmas link (and an old bookmark to one) lands on Home with nothing Christmas on it.
if (CHRISTMAS_HIDDEN) ["xmas-summer", "xmas-snow", "xmas-off", "xmas-shared", "g4", "app-icon"].forEach((k) => { ENTRY[k] = () => { withFamily(); return "home"; }; });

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

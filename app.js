// TeaTime onboarding v2.1 — hash router, Home feed template and screen behaviour.

const GRID_PHOTOS = ["birthday", "beach", "newborn", "dog", "roses", "dinner", "trophy", "drawing"];


const ROUTES = [
  "tv", "a1", "a2", "a3", "b1", "b-a2", "b2", "b3", "b4", "b5", "b6",
  "c1", "c2", "c3", "photos-off", "all-photos", "picker", "moment", "shared",
  "e1", "e2", "e4", "e5", "e6", "e7", "declined", "f1", "f4",
  "home", "home-connect", "home-sent", "home-approve", "g2", "g3",
  "families", "families-add", "family", "family-edit", "family-new", "notifications", "profile",
];
// Routes drawn by another screen's section: sheets over Home (D3, F2, F3), the story player, E1 after a decline.
const SECTION_OF = { "b-a2": "a2", "home-connect": "home", "home-sent": "home", "home-approve": "home", "families-add": "families", declined: "e1", g2: "story", g3: "story" };
// Routes that only set where the journey started, then show its first screen.
const ENTRY = {
  ad: () => { saveSession({ path: "b", joinVia: null }); openingNext = true; return "b1"; },      // ad, poster or app store
  tvqr: () => { saveSession({ path: "b", joinVia: "tvqr" }); openingNext = true; return "b1"; },  // the small QR on the TV's Home
  // The app opens (also the bare link): the opening, then sign in. A fresh start, as after scanning the TV.
  opening: () => { saveSession({ path: "a", joinVia: null }); openingNext = true; return "a1"; },
};
const STORE_KEY = "teatime.setup";
const SESSION_KEY = "teatime.session";
const FAMILY_PIN = "482917"; // placeholder until the family service exists (any other PIN shows the error)

const device = document.querySelector(".device");
const toastEl = document.querySelector(".toast");
let timers = [];

/* ---------- Build repeated markup ---------- */

function buildGrids() {
  const tiles = GRID_PHOTOS.map(
    (name) => `<div><img src="assets/photo-${name}.png" alt="" loading="lazy" decoding="async"></div>`
  ).join("");
  document.querySelectorAll("[data-grid]").forEach((grid) => {
    grid.innerHTML = tiles + `<button class="moments-more" type="button" data-go="all-photos">+${TOTAL_FOUND - 8}</button>`;
  });
}

/* ---------- Session: which path, phone number, name (kept across refreshes) ---------- */

function loadSession() {
  try {
    return { path: "a", phone: "", first: "May", last: "Johnson", ...JSON.parse(sessionStorage.getItem(SESSION_KEY) || "{}") };
  } catch {
    return { path: "a", phone: "", first: "May", last: "Johnson" };
  }
}

function saveSession(patch) {
  try { sessionStorage.setItem(SESSION_KEY, JSON.stringify({ ...loadSession(), ...patch })); } catch { /* private mode */ }
}

const fullName = () => { const s = loadSession(); return `${s.first} ${s.last}`.trim() || "You"; };
const signInScreen = () => (loadSession().path === "b" ? "b1" : "a1");
const photoPrompt = () => (loadSession().path === "b" ? "b-a2" : "a2");
// Straight after sign-in: name the family (E1), or ask to join the TV's family when they scanned its small QR.
// Signing in = a new account in this prototype: nothing from an earlier run in this tab carries over
// (families, uploads used, subscription, notifications). The journey so far (path, TV scanned, phone) is kept.
function startNewAccount() {
  saveSession({ families: [], familyId: null, uploads: 0, subscribed: false, events: [], push: null, uploading: null, joinPending: false,
    pendingMoment: null, inviteNudge: false, inviteDismissed: false, connectSeen: false, community: null, resident: null,
    homeFeed: null, paywallFrom: null, lastShared: null, picked: [], caption: "", scan: null, people: null, suggest: null, ringsIntro: false, peopleDraft: null });
}
const afterSignIn = () => (loadSession().joinVia === "tvqr" ? "f1" : "e1");

/* ---------- Set-up details (B5 → B6–B8), kept across refreshes ---------- */

function loadSetup() {
  try {
    return { who: "Mum", tv: "Google TV", ...JSON.parse(sessionStorage.getItem(STORE_KEY) || "{}") };
  } catch {
    return { who: "Mum", tv: "Google TV" };
  }
}

function saveSetup(setup) {
  try { sessionStorage.setItem(STORE_KEY, JSON.stringify(setup)); } catch { /* private mode: keep in memory only */ }
}

const STORE_NAMES = { "Google TV": "app store", "Android TV": "Play Store", "Amazon Fire TV": "Appstore", "Apple TV": "App Store" };

function setupText({ who, tv }) {
  const name = who.trim();
  const store = STORE_NAMES[tv] || "app store";
  return {
    title: name ? `Send this to ${name}` : "Send the set-up",
    greeting: `${name ? name + ", I" : "I"} have put 100 of our photos on TeaTime for your TV.`,
    steps: [`1. On your TV, open the ${store} and search TeaTime.`, "2. Open it and choose Enter a Code from Family.", "3. Type 7351"],
    sign: `${loadSession().first || "Me"} x`,
    waiting: `Waiting for ${name ? name + "’s" : "their"} TV`,
    connectedLabel: `${name ? name + "’s" : "Their"} TV on`,
    push: name === "Mum"
      ? "Mum’s TV is connected. Your photos are playing on it."
      : `${name ? name + "’s" : "Their"} TV is connected. Your photos are playing on it.`,
  };
}

function initSetupForm() {
  const form = document.getElementById("setup-form");
  const setup = loadSetup();
  form.who.value = setup.who;
  form.tv.value = setup.tv;
  form.addEventListener("input", () => saveSetup({ who: form.who.value, tv: form.tv.value }));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    saveSetup({ who: form.who.value, tv: form.tv.value });
    go("b6");
  });
}

/* ---------- Sign in: Apple / Google sheets and the phone number path ---------- */

const PROVIDER = { apple: "Apple", google: "Google" };

function openSheet(provider) {
  closeSheet();
  const layer = device.querySelector(`[data-sheet="${provider}"]`);
  layer.hidden = false;
  layer.querySelector("button")?.focus({ preventScroll: true });
}

function closeSheet() {
  device.querySelectorAll("[data-sheet]").forEach((l) => { l.hidden = true; });
}

function resetSigningIn(screen) {
  screen.querySelectorAll("[data-signin]").forEach((b) => {
    b.querySelector("[data-label]").textContent = `Continue with ${PROVIDER[b.dataset.signin]}`;
  });
  screen.querySelectorAll(".is-dimmed").forEach((el) => el.classList.remove("is-dimmed"));
  screen.querySelector(".actions")?.removeAttribute("aria-busy");
}

function startSigningIn(provider) {
  closeSheet();
  const screen = device.querySelector(`[data-screen="${signInScreen()}"]`);
  const actions = screen.querySelector(".actions");
  actions.setAttribute("aria-busy", "true");
  [...actions.children].forEach((el) => {
    if (el.dataset.signin === provider) el.querySelector("[data-label]").textContent = `Signing in with ${PROVIDER[provider]}…`;
    else el.classList.add("is-dimmed");
  });
  later(() => {
    if (!navigator.onLine) {
      // Real failure case: toast for a few seconds, buttons ready again.
      resetSigningIn(screen);
      toast(`Couldn’t sign in with ${PROVIDER[provider]}. Try again.`);
      return;
    }
    // Demo identities: the person using the phone is May Johnson (3 Dec); whoever scanned the TV’s small QR is Tom, asking to join Sarah’s family.
    startNewAccount();
    saveSession({ provider, ...(loadSession().joinVia === "tvqr" ? { first: "Tom", last: "Nguyen" } : { first: "May", last: "Johnson" }) });
    go(afterSignIn());
  }, 1400);
}

// Swipe a sheet down to close it, like the phone’s own sheets (the connect sheet means “later”).
function initSheetSwipe() {
  device.querySelectorAll(".system-sheet, .connect-sheet, .option-sheet").forEach((sheet) => {
    let startY = null;
    sheet.addEventListener("pointerdown", (e) => { if (!e.target.closest("button")) startY = e.clientY; });
    sheet.addEventListener("pointermove", (e) => {
      if (startY === null) return;
      sheet.style.transform = `translateY(${Math.max(0, e.clientY - startY)}px)`;
    });
    const end = (e) => {
      if (startY === null) return;
      const moved = e.clientY - startY;
      startY = null;
      sheet.style.transform = "";
      if (moved > 80) {
        if (!sheet.classList.contains("connect-sheet") && !sheet.classList.contains("option-sheet")) closeSheet();
        else if (sheet.closest("[data-overlay]")) closeOverlays();
        else go(SECTION_OF[location.hash.slice(1)] || "home", { replace: true });
      }
    };
    sheet.addEventListener("pointerup", end);
    sheet.addEventListener("pointercancel", end);
  });
}

function initPhoneForms() {
  const phoneForm = document.getElementById("phone-form");
  const codeForm = document.getElementById("code-form");
  const nameForm = document.getElementById("name-form");
  const digits = (v) => v.replace(/\D/g, "");

  phoneForm.phone.value = loadSession().phone;
  const checkPhone = () => { phoneForm.querySelector("[type=submit]").disabled = digits(phoneForm.phone.value).length < 9; };
  phoneForm.addEventListener("input", () => { saveSession({ phone: phoneForm.phone.value.trim() }); checkPhone(); });
  phoneForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (digits(phoneForm.phone.value).length >= 9) go("c2");
  });
  checkPhone();

  const boxes = [...codeForm.querySelectorAll(".code-box")];
  const paintCode = () => {
    const code = digits(codeForm.code.value).slice(0, 6);
    codeForm.code.value = code;
    boxes.forEach((b, i) => {
      b.textContent = code[i] || "";
      b.classList.toggle("is-active", i === Math.min(code.length, 5));
    });
    codeForm.querySelector("[type=submit]").disabled = code.length < 6;
  };
  codeForm.code.addEventListener("input", paintCode);
  codeForm.addEventListener("submit", (e) => {
    e.preventDefault();
    // New numbers are asked for a name; a known number would go straight to Home.
    if (codeForm.code.value.length === 6) go("c3");
  });
  codeForm.querySelector("[data-resend]").addEventListener("click", () => {
    codeForm.code.value = "";
    paintCode();
    codeForm.code.focus();
    toast(`New code sent to ${loadSession().phone || "your phone"}`);
  });
  paintCode();

  const checkName = () => { nameForm.querySelector("[type=submit]").disabled = !nameForm.first.value.trim(); };
  nameForm.addEventListener("input", checkName);
  nameForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!nameForm.first.value.trim()) return;
    startNewAccount();
    saveSession({ first: nameForm.first.value.trim(), last: nameForm.last.value.trim(), provider: null });
    go(afterSignIn());
  });
  checkName();
}

/* ---------- Photos: all 100, the picker, and the New moment screen ---------- */

const TOTAL_FOUND = 100; // the best 100 from the last 3 months (8 Dec: 3 months, Peter)
const PICK_LIMIT = 10;
const ALL_PHOTO_MONTHS = [
  { label: "December 2025 · 14 photos", photos: ["dog", "dinner", "trophy", "drawing", "beach", "newborn"] },
  { label: "November 2025 · 9 photos", photos: ["roses", "birthday", "dog", "dinner", "trophy", "drawing"] },
];
const PICKER_PHOTOS = ["dog", "dinner", "trophy", "drawing", "beach", "newborn", "roses", "birthday"];

const photosFound = () => (loadSession().path === "b" ? "b2" : "a3");
const photoCount = () => TOTAL_FOUND - (loadSession().excluded || []).length;
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
let excludedDraft = new Set();

function buildAllPhotos() {
  device.querySelector("[data-all-photos]").innerHTML = ALL_PHOTO_MONTHS.map((m, mi) => `
    <p class="month-label">${m.label}</p>
    <div class="month-grid">${m.photos.map((p, pi) => `
      <button class="pick-tile" type="button" aria-pressed="true" aria-label="Photo ${pi + 1}, ${m.label.split(" · ")[0]}" data-pick-tile="${mi}-${pi}">
        <img src="assets/photo-${p}.png" alt="" loading="lazy" decoding="async"><span class="pick-tick"></span>
      </button>`).join("")}
    </div>`).join("");
}

function paintAllPhotos() {
  device.querySelectorAll("[data-pick-tile]").forEach((t) => t.setAttribute("aria-pressed", String(!excludedDraft.has(t.dataset.pickTile))));
  const verb = loadSession().path === "b" ? "Keep" : "Send";
  device.querySelector("[data-all-confirm]").textContent = `${verb} ${TOTAL_FOUND - excludedDraft.size} Photos`;
}

function buildPicker() {
  device.querySelector("[data-picker-grid]").innerHTML =
    `<button class="picker-tile picker-camera" type="button" data-todo="Camera"><img src="assets/icon-camera.svg" alt="" width="26" height="26">Camera</button>` +
    PICKER_PHOTOS.map((p, i) => `
      <button class="picker-tile" type="button" aria-pressed="false" aria-label="Photo ${i + 1}" data-picker-photo="${p}">
        <img src="assets/photo-${p}.png" alt="" loading="lazy" decoding="async"><span class="picker-badge"></span>
      </button>`).join("");
}

let pickerPreview = null;
function paintPicker() {
  const picked = loadSession().picked || [];
  device.querySelectorAll("[data-picker-photo]").forEach((t) => {
    const n = picked.indexOf(t.dataset.pickerPhoto);
    t.setAttribute("aria-pressed", String(n >= 0));
    t.querySelector(".picker-badge").textContent = n >= 0 ? n + 1 : "";
  });
  const shown = picked.includes(pickerPreview) ? pickerPreview : picked[picked.length - 1] || PICKER_PHOTOS[0];
  device.querySelector("[data-picker-preview]").src = `assets/photo-${shown}.png`;
  device.querySelector("[data-picker-counter]").textContent = picked.length ? `${picked.indexOf(shown) + 1} / ${picked.length}` : "";
  const next = device.querySelector("[data-picker-next]");
  next.disabled = !picked.length;
  next.textContent = picked.length ? `Next · ${picked.length}` : "Next";
}

function togglePickerPhoto(name) {
  const picked = [...(loadSession().picked || [])];
  const at = picked.indexOf(name);
  if (at >= 0) picked.splice(at, 1);
  else if (picked.length >= PICK_LIMIT) return toast("Up to 10 photos or videos per moment");
  else picked.push(name);
  pickerPreview = name;
  saveSession({ picked });
  paintPicker();
}

function openPicker() {
  const from = location.hash.slice(1) || "tv";
  if (from !== "picker" && from !== "moment") saveSession({ pickerFrom: from, picked: [], caption: "" });
  pickerPreview = null;
  go("picker");
}

// New moment: every picked photo in a swipeable preview, thumbnails under it (tap to jump, + to add more).
function paintMomentPhotos(screen, picked) {
  const track = screen.querySelector("[data-moment-track]");
  const counter = screen.querySelector("[data-moment-counter]");
  const thumbs = screen.querySelector("[data-moment-thumbs]");
  track.innerHTML = picked.map((p, i) => `<img src="assets/photo-${p}.png" alt="Photo ${i + 1} of ${picked.length}" decoding="async">`).join("");
  track.scrollLeft = 0;
  thumbs.innerHTML = (picked.length > 1 ? picked.map((p, i) => `
    <button class="moment-thumb" type="button" data-moment-thumb="${i}" aria-label="Show photo ${i + 1}" aria-current="${i === 0}"><img src="assets/photo-${p}.png" alt=""></button>`).join("") : "")
    + (picked.length < PICK_LIMIT ? `<button class="moment-thumb-add" type="button" data-go="picker" aria-label="Add more photos"><img src="assets/icon-plus.svg" alt=""></button>` : "");
  const paint = () => {
    const k = Math.min(picked.length - 1, Math.round(track.scrollLeft / Math.max(1, track.clientWidth)));
    counter.textContent = `${k + 1}/${picked.length}`;
    thumbs.querySelectorAll("[data-moment-thumb]").forEach((t) => t.setAttribute("aria-current", String(Number(t.dataset.momentThumb) === k)));
  };
  counter.hidden = picked.length < 2;
  paint();
  track.onscroll = paint;
  thumbs.onclick = (e) => {
    const t = e.target.closest("[data-moment-thumb]");
    if (t) track.scrollTo({ left: Number(t.dataset.momentThumb) * track.clientWidth, behavior: "smooth" });
  };
}

// The caption card: characters left, and "Written by TeaTime" while the caption is still the one TeaTime suggested.
function paintCaptionCard(form) {
  const value = form.caption.value;
  const count = form.querySelector("[data-caption-count]");
  count.textContent = `${value.length} / 250`;
  count.classList.toggle("is-near", value.length >= 230);
  const ai = loadSession().aiCaption;
  form.querySelector("[data-ai-chip]").hidden = !ai || value.trim() !== ai;
}

function initMomentForm() {
  const form = document.getElementById("moment-form");
  form.caption.addEventListener("input", () => { saveSession({ caption: form.caption.value }); paintCaptionCard(form); });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const { picked = [], caption = "" } = loadSession();
    if (!picked.length) return go("picker");
    // Never blocked: past the 3 free uploads the moment still uploads, but arrives locked (finishMoment).
    startMomentUpload({ photos: picked, caption: caption.trim() });
  });
}

/* ---------- E1 · Name your family, E2 · family PIN, E4–E7 · care community ---------- */

// "Johnson" → "The Johnsons" (pre-filled from the Apple / Google / phone surname).
function familyFromSurname(last) {
  const name = (last || "").trim();
  if (!name) return "";
  return `The ${/(s|x|z|ch|sh)$/i.test(name) ? name + "es" : name + "s"}`;
}

// Placeholder directory until the community service exists.
const COMMUNITIES = [
  { name: "Cheltenham Manor", place: "Cheltenham VIC", kind: "care home" },
  { name: "Cheltenham Gardens", place: "Cheltenham VIC", kind: "retirement village" },
  { name: "Chelsea Heights Care", place: "Chelsea Heights VIC", kind: "care home" },
  { name: "Bayside Gardens", place: "Brighton VIC", kind: "care home" },
  { name: "Lakeside Lodge", place: "Mentone VIC", kind: "retirement village" },
  { name: "Sandringham House", place: "Sandringham VIC", kind: "care home" },
];
// Residents each community has listed. `her` only where the community's own record says so;
// a name typed in by the family never decides the pronoun.
const RESIDENTS = {
  "Cheltenham Manor": [{ first: "Margaret", last: "Johnson", room: "Room 12 · Lakeside wing", her: true }],
  "Cheltenham Gardens": [{ first: "Joan", last: "Smith", room: "Unit 4 · Garden court", her: true }],
};

const DEFAULT_COMMUNITY = "Cheltenham Manor";
const DEFAULT_RESIDENT = RESIDENTS[DEFAULT_COMMUNITY][0];
const careResident = () => loadSession().resident || DEFAULT_RESIDENT;
const pron = (r) => (r.her ? { obj: "her", pos: "her" } : { obj: "them", pos: "their" });
const possessive = (name) => `${name}’s`;

const prefixLen = (a, b) => { let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; return i; };
const escapeHtml = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// Results appear as you type; a word that starts like the search counts, so "Chelt" also finds Chelsea.
function matchCommunities(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const need = Math.min(q.length, 4);
  return COMMUNITIES.map((c) => {
    const words = c.name.toLowerCase().split(/\s+/);
    let best = { len: 0, word: -1 };
    words.forEach((w, i) => { const len = prefixLen(q, w); if (len > best.len) best = { len, word: i }; });
    const inName = c.name.toLowerCase().includes(q);
    const inPlace = c.place.toLowerCase().includes(q) || c.place.toLowerCase().split(/\s+/).some((w) => prefixLen(q, w) >= need);
    const score = inName ? 100 + q.length : best.len >= need ? best.len : inPlace ? 1 : 0;
    return { c, score, best };
  }).filter((m) => m.score > 0).sort((x, y) => y.score - x.score);
}

function highlightName(name, best) {
  if (best.word < 0 || !best.len) return escapeHtml(name);
  const words = name.split(/(\s+)/); // keep the spaces
  let wi = -1;
  return words.map((w) => {
    if (/^\s+$/.test(w)) return w;
    wi += 1;
    return wi === best.word ? `<mark>${escapeHtml(w.slice(0, best.len))}</mark>${escapeHtml(w.slice(best.len))}` : escapeHtml(w);
  }).join("");
}

function paintCommunities() {
  const input = device.querySelector("[data-community-search]");
  const matches = matchCommunities(input.value);
  device.querySelector("[data-community-clear]").hidden = !input.value;
  const count = device.querySelector("[data-community-count]");
  count.textContent = !input.value.trim() ? "" : matches.length ? `${matches.length} ${matches.length === 1 ? "community matches" : "communities match"}` : "No communities match";
  device.querySelector("[data-community-results]").innerHTML = matches.map(({ c, best }) => `
    <li><button class="result" type="button" data-community="${escapeHtml(c.name)}">
      <img src="assets/icon-pin.svg" alt="" width="22" height="22">
      <span class="result-text"><span class="result-name">${highlightName(c.name, best)}</span><span class="result-sub">${c.place} · ${c.kind}</span></span>
    </button></li>`).join("");
}

function initFamilyForms() {
  // E1: Continue right under the name, so most people tap once.
  const familyForm = document.getElementById("family-form");
  const checkFamily = () => { familyForm.querySelector("[type=submit]").disabled = !familyForm.family.value.trim(); };
  familyForm.family.addEventListener("input", () => { saveSession({ familyDraft: familyForm.family.value }); checkFamily(); });
  familyForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = familyForm.family.value.trim();
    if (!name) return familyForm.family.focus();
    saveSession({ family: name, familyDraft: name, community: null, resident: null });
    // Path A started on the TV: that TV is added to the family named here (A1 note).
    // It asks "Who's watching?" on the TV next, and takes the name typed there (home.js: tvNamedItself).
    ensureOwnFamily(name, loadSession().path === "a" ? { tvs: [{ name: NEW_TV, place: "Lounge room", state: "on", naming: true }] } : {});
    go(photoPrompt());
  });

  // E2: the PIN joins straight away — no approval.
  const pinForm = document.getElementById("pin-form");
  const pinBox = pinForm.querySelector(".pin-input");
  const pinBoxes = [...pinForm.querySelectorAll(".code-box")];
  const pinError = pinForm.querySelector("#pin-error");
  const paintPin = () => {
    const pin = pinForm.pin.value.replace(/\D/g, "").slice(0, 6);
    pinForm.pin.value = pin;
    pinBoxes.forEach((b, i) => {
      b.textContent = pin[i] || "";
      b.classList.toggle("is-active", i === Math.min(pin.length, 5));
    });
    pinForm.querySelector("[type=submit]").disabled = pin.length < 6;
  };
  pinForm.pin.addEventListener("input", () => {
    pinBox.classList.remove("is-error");
    pinError.hidden = true;
    pinForm.pin.removeAttribute("aria-invalid");
    paintPin();
  });
  pinForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (pinForm.pin.value.length < 6) return;
    if (pinForm.pin.value !== FAMILY_PIN) {
      pinBox.classList.add("is-error");
      pinError.hidden = false;
      pinForm.pin.setAttribute("aria-invalid", "true");
      pinForm.pin.select();
      return;
    }
    saveSession({ family: "The Johnsons", joinedBy: "pin", inOnboarding: false });
    joinFamily(johnsonsFamily("member"));
    seedFamilyEvents();
    addEvent({ kind: "person", who: "Sarah", text: "You joined <b>The Johnsons</b>" });
    queuePush("You’ve joined The Johnsons. Their moments are playing on Lisa’s TV.");
    pinForm.pin.value = "";
    paintPin();
    go("home");
  });
  paintPin();

  // E4: search the communities.
  const search = device.querySelector("[data-community-search]");
  search.value = loadSession().communityQuery || "";
  search.addEventListener("input", () => { saveSession({ communityQuery: search.value }); paintCommunities(); });
  search.addEventListener("keydown", (e) => {
    // Enter picks the only match, so a keyboard user doesn't have to tab to it.
    if (e.key !== "Enter") return;
    const first = device.querySelector("[data-community]");
    if (first && matchCommunities(search.value).length === 1) first.click();
  });
  device.querySelector("[data-community-clear]").addEventListener("click", () => {
    search.value = "";
    saveSession({ communityQuery: "" });
    paintCommunities();
    search.focus();
  });
  paintCommunities();

  // E5: first and last name only; matched against the community's list, ignoring case.
  const residentForm = document.getElementById("resident-form");
  const checkResident = () => {
    residentForm.querySelector("[type=submit]").disabled = !residentForm.first.value.trim() || !residentForm.last.value.trim();
  };
  residentForm.addEventListener("input", () => {
    saveSession({ residentDraft: { first: residentForm.first.value, last: residentForm.last.value } });
    checkResident();
  });
  residentForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const first = residentForm.first.value.trim();
    const last = residentForm.last.value.trim();
    if (!first || !last) return;
    const community = loadSession().community || DEFAULT_COMMUNITY;
    const found = (RESIDENTS[community] || []).find((r) => r.first.toLowerCase() === first.toLowerCase() && r.last.toLowerCase() === last.toLowerCase());
    saveSession({ resident: found ? { ...found } : { first, last }, matched: !!found });
    go(found ? "e6" : "e7");
  });
  residentForm.checkResident = checkResident;
}

/* ---------- Uploads: 3 free, the 4th asks for a subscription ---------- */

// Bulk at sign-up = upload 1; every moment shared after that is one more. Paid care communities skip the paywall.
function countUpload() {
  const s = loadSession();
  saveSession({ uploads: (s.uploads || 0) + 1 });
}
// Back to wherever the paywall was opened from (the lock on Home, Profile or a notification).
function leavePaywall() {
  const from = loadSession().paywallFrom || "home";
  saveSession({ paywallFrom: null });
  go(from, { replace: true });
}
// The free allowance: 3 uploads per account. Subscribed, or a family run by a paid care community → no limit.
const FREE_UPLOADS = 3;
const noLimit = () => !!loadSession().subscribed || !!currentFamily()?.community;
const freeUploadsLeft = () => Math.max(0, FREE_UPLOADS - (loadSession().uploads || 0));
const needsPaywall = () => !noLimit() && freeUploadsLeft() === 0;

/* ---------- G2 / G3 · Story player ---------- */

const STORY_MS = 3000;
const MONTHS = ["May", "June", "July", "August", "September", "October"];
const STORY_PHOTOS = ["beach", "birthday", "newborn", "dog", "roses", "dinner", "trophy", "drawing"];
const STORY_CAPTIONS = { beach: "Beach day", birthday: "Lily’s birthday", newborn: "Welcome home", dog: "Walk with Biscuit", roses: "Tree night", dinner: "Sunday dinner", trophy: "Footy final", drawing: "Fridge art", hero: "Park walk" };
const PLACE_SPOTS = ["Lake Daylesford", "Wombat Hill Botanic Gardens", "Daylesford Sunday Market", "Hepburn Springs", "Jubilee Lake", "The Convent Gallery", "Lavandula Swiss Italian Farm"];

// Timeline = 6–7 photos a month over 3 months; a place = photos taken in the same spot.
const STORIES = {
  g2: {
    title: "Three months with the Johnsons", // replaced with the family name when it plays
    sub: "August – October 2026 · 20 photos",
    count: 20,
    photo: (i) => STORY_PHOTOS[i % STORY_PHOTOS.length],
    chip: (i) => `${MONTHS[Math.min(5, Math.floor((i * 6) / 20))]} 2026`,
    caption: (i, p) => `${STORY_CAPTIONS[p]} · ${3 + ((i * 7) % 25)} ${MONTHS[Math.min(5, Math.floor((i * 6) / 20))]} 2026 · from ${loadSession().first || "your"}’s upload`,
  },
  g3: {
    title: "Moments in Daylesford",
    sub: "August 2026 · 14 photos",
    count: 14,
    photo: (i) => ["hero", "roses", "dog", "dinner", "beach", "trophy", "drawing"][i % 7],
    chip: () => "Daylesford, VIC",
    caption: (i) => `${PLACE_SPOTS[i % PLACE_SPOTS.length]} · ${2 + i} August 2026`,
  },
};

const story = { id: "g2", i: 0, remaining: STORY_MS, started: 0, timer: null, paused: false };
const storyScreen = () => device.querySelector('[data-screen="story"]');
const storyPhotoSrc = (p) => (p === "hero" ? "assets/hero-photo.png" : `assets/photo-${p}.png`);

function paintStory() {
  const s = STORIES[story.id];
  const screen = storyScreen();
  const p = s.photo(story.i);
  screen.querySelector("[data-story-photo]").src = storyPhotoSrc(p);
  const family = loadSession().family;
  screen.querySelector("[data-story-title]").textContent = story.id === "g2" && family ? `Three months with ${family.replace(/^The /, "the ")}` : s.title;
  screen.querySelector("[data-story-sub]").textContent = s.sub;
  screen.querySelector("[data-story-chip]").textContent = s.chip(story.i);
  screen.querySelector("[data-story-caption]").textContent = s.caption(story.i, p);
  screen.querySelector("[data-story-step]").textContent = `${story.i + 1} of ${s.count} · tap to skip, hold to pause`;
  screen.querySelector("[data-story-progress]").innerHTML = Array.from({ length: s.count }, (_, k) =>
    `<span class="story-seg${k < story.i ? " is-done" : k === story.i ? " is-current" : ""}"></span>`).join("");
  screen.style.setProperty("--story-ms", `${STORY_MS}ms`);
  // Load the next photo early so the change is instant.
  new Image().src = storyPhotoSrc(s.photo((story.i + 1) % s.count));
}

function storyPlay() {
  clearTimeout(story.timer);
  story.started = Date.now();
  story.timer = setTimeout(storyNext, story.remaining);
  timers.push(story.timer);
}

function storyGoTo(i) {
  const s = STORIES[story.id];
  if (i >= s.count) return closeStory();
  story.i = Math.max(0, i);
  story.remaining = STORY_MS;
  paintStory();
  if (!story.paused) storyPlay();
}
const storyNext = () => storyGoTo(story.i + 1);

function storyPause(on) {
  if (on === story.paused) return;
  story.paused = on;
  storyScreen().classList.toggle("is-paused", on);
  if (on) {
    clearTimeout(story.timer);
    story.remaining = Math.max(200, story.remaining - (Date.now() - story.started));
  } else {
    storyPlay();
  }
}

function closeStory() {
  clearTimeout(story.timer);
  go(loadSession().storyFrom || "g1", { replace: true });
}

function initStoryPlayer() {
  const tap = device.querySelector("[data-story-tap]");
  let holdTimer = null;
  let held = false;
  tap.addEventListener("pointerdown", () => {
    held = false;
    holdTimer = setTimeout(() => { held = true; storyPause(true); }, 220);
  });
  tap.addEventListener("pointerup", (e) => {
    clearTimeout(holdTimer);
    if (held) return storyPause(false); // let go after holding: carry on
    const box = tap.getBoundingClientRect();
    storyGoTo(story.i + (e.clientX - box.left < box.width / 3 ? -1 : 1)); // left third goes back
  });
  tap.addEventListener("pointercancel", () => { clearTimeout(holdTimer); if (held) storyPause(false); });
  tap.addEventListener("contextmenu", (e) => e.preventDefault()); // long-press is pause, not a menu
  document.addEventListener("keydown", (e) => {
    if (!/^#g[2-5]$/.test(location.hash)) return;
    if (e.key === "ArrowRight") storyGoTo(story.i + 1);
    else if (e.key === "ArrowLeft") storyGoTo(story.i - 1);
    else if (e.key === " ") { e.preventDefault(); storyPause(!story.paused); }
  });
  // Switching away from the app pauses the story; coming back carries on.
  document.addEventListener("visibilitychange", () => {
    if (/^#g[2-5]$/.test(location.hash)) storyPause(document.hidden);
  });
}

/* ---------- Flows: what each choice does to the state, then where it goes ---------- */

// The family's moments and TV live in home.js; these are the onboarding steps that change them.
function bulkFromPhotos(keptOnly) {
  const count = photoCount();
  addMyMoment({ kind: "bulk", photos: GRID_PHOTOS, count, meta: `${count} photos · Aug – Oct 2026`, caption: "" });
  countUpload();
  saveSession({ ringsIntro: true }); // its Memories rings arrive once the photos are in (home.js)
}

// After "Send now" / "Send N photos": path A has the TV in front of them, so they start arriving.
function sendAll() {
  bulkFromPhotos(false);
  if (tvOnList(currentFamily()).length) startBulkUpload();
  go("home");
}

// "Keep these" (path B): photos are kept for the TV, then Which TV.
function keepAll() {
  bulkFromPhotos(true);
  go("b3");
}

// Where a shared moment lands. A first share with no TV asks for one (D3); path B in onboarding goes on to Which TV.
function afterShareRoute() {
  const s = loadSession();
  const f = currentFamily();
  if (f && !f.tvs.length && !s.connectSeen) {
    saveSession({ connectSeen: true });
    return s.path === "b" && s.inOnboarding ? "b3" : "home-connect";
  }
  return "shared";
}

const SHARE_STEP_MS = 420;
let uploadTimer = null;

// Share: the photos upload one by one over the preview, then the Shared screen (or D3 / B3).
function startMomentUpload(moment) {
  const screen = device.querySelector('[data-screen="moment"]');
  const overlay = screen.querySelector("[data-upload-overlay]");
  const fam = currentFamily();
  overlay.hidden = false;
  screen.querySelector("[data-upload-title]").textContent = `Sharing to ${fam?.name || "your family"}…`;
  screen.querySelector("[type=submit]").hidden = true;
  screen.querySelector("[data-upload-cancel]").hidden = false;
  let done = 0;
  const total = moment.photos.length;
  const step = () => {
    done += 1;
    screen.querySelector("[data-upload-count]").textContent = `${Math.min(done, total)} of ${plural(total, "photo")}`;
    if (done < total) uploadTimer = setTimeout(step, SHARE_STEP_MS);
    else uploadTimer = setTimeout(() => finishMoment(moment), 500);
  };
  screen.querySelector("[data-upload-count]").textContent = `0 of ${plural(total, "photo")}`;
  uploadTimer = setTimeout(step, SHARE_STEP_MS);
}

function resetMomentUpload() {
  clearTimeout(uploadTimer);
  const screen = device.querySelector('[data-screen="moment"]');
  screen.querySelector("[data-upload-overlay]").hidden = true;
  screen.querySelector("[type=submit]").hidden = false;
  screen.querySelector("[data-upload-cancel]").hidden = true;
}

function finishMoment(moment) {
  // 4th upload onwards without a subscription: uploaded, but locked — it doesn't open or play on the TV until they subscribe.
  const locked = needsPaywall();
  countUpload();
  addMyMoment({ kind: "own", photos: moment.photos, count: moment.photos.length, meta: `Just now · ${plural(moment.photos.length, "photo")}`, caption: moment.caption, locked });
  saveSession({ picked: [], caption: "", pendingMoment: null, lastShared: moment });
  const f = currentFamily();
  resetMomentUpload();
  if (locked) {
    const n = lockedCount();
    addEvent({ kind: "plan", text: `${n === 1 ? "1 moment is" : `${n} moments are`} locked in <b>${escapeHtml(f?.name || "your family")}</b>. Subscribe to see ${n === 1 ? "it" : "them"} and send ${n === 1 ? "it" : "them"} to the TV.`, icon: "lock", go: "f4" });
    go("home", { replace: true });
    return toast("Uploaded and locked. Tap the lock to unlock it.");
  }
  const tv = tvOnList(f)[0];
  if (tv) later(() => addEvent({ kind: "person", who: ownerOf(tv.name) || "Lisa", text: `<b>${ownerOf(tv.name) || "Lisa"}</b> saw your photo on the big screen`, thumb: moment.photos[0] }), 4000);
  go(afterShareRoute(), { replace: true });
}

function handleNewClick(el) {
  if (handleHomeClick(el)) return true;
  if (el.dataset.story) {
    saveSession({ storyFrom: location.hash.slice(1) || "home" });
    go(el.dataset.story);
  } else if (el.hasAttribute("data-story-close")) {
    closeStory();
  } else if (el.hasAttribute("data-send-all")) {
    sendAll();
  } else if (el.hasAttribute("data-keep-all")) {
    keepAll();
  } else if (el.hasAttribute("data-skip-photos")) {
    // Skip: Home with nothing sent (D1).
    saveSession({ path: "d", inOnboarding: false });
    go("home");
  } else if (el.dataset.community) {
    saveSession({ community: el.dataset.community, residentDraft: null });
    go("e5");
  } else if (el.hasAttribute("data-resident-join") || el.hasAttribute("data-care-continue")) {
    // Matched: joins the resident's family. No match: a family is made at once and the community is told.
    // Photos next, as in Flow 2.
    const r = careResident();
    // E6 matched → linked to the community at once; E7 → pending until the community confirms.
    ensureOwnFamily(`${possessive(r.first)} family`, { forWhom: r.first, community: loadSession().community || DEFAULT_COMMUNITY, communityStatus: el.hasAttribute("data-resident-join") ? "linked" : "pending" });
    saveSession({ family: `${possessive(r.first)} family`, path: "b" });
    go(photoPrompt());
  } else if (el.hasAttribute("data-not-family")) {
    saveSession({ joinVia: null });
    go("e1");
  } else if (el.hasAttribute("data-ask-join")) {
    // Their own (empty) Home while the admin decides.
    ensureOwnFamily(familyFromSurname(loadSession().last) || "My family");
    saveSession({ joinPending: true, joinVia: null, inOnboarding: false });
    go("home-sent");
  } else if (el.dataset.approve) {
    const yes = el.dataset.approve === "yes";
    if (yes) {
      const f = currentFamily();
      updateFamily(f.id, (fam) => ({ members: [...fam.members, { first: "Tom", last: "Nguyen", rel: "" }] }));
      addEvent({ kind: "person", who: "Tom", text: "<b>Tom</b> joined The Johnsons" });
    }
    go("home", { replace: true });
    toast(yes ? "Tom is in. He’s been told ‘You’re in’." : "Tom has been told. Nothing else changes.");
  } else if (el.hasAttribute("data-connect-close")) {
    go("home", { replace: true });
  } else if (el.hasAttribute("data-tv-later")) {
    saveSession({ inOnboarding: false });
    go("home");
  } else if (el.hasAttribute("data-tv-scan")) {
    connectTvHere();
    saveSession({ inOnboarding: false });
    go("home");
  } else if (el.hasAttribute("data-shared-done")) {
    go(loadSession().path === "b" && loadSession().inOnboarding && !currentFamily()?.tvs.length ? "b3" : "home");
  } else if (el.hasAttribute("data-upload-cancel")) {
    resetMomentUpload();
    toast("Nothing sent. Your photos stay on your phone.");
  } else if (el.hasAttribute("data-push")) {
    el.classList.remove("is-shown");
    if (el.dataset.pushGo) go(el.dataset.pushGo);
  } else if (el.hasAttribute("data-subscribe")) {
    // Every locked moment opens and starts playing on the TV.
    const n = unlockAll();
    saveSession({ subscribed: true });
    leavePaywall();
    toast(n ? `Subscribed. ${n === 1 ? "Your moment is" : `${n} moments are`} unlocked — demo only, no payment taken.` : "Subscribed. Demo only — no payment taken.");
  } else if (el.hasAttribute("data-not-now") || el.hasAttribute("data-paywall-back")) {
    // Nothing changes: locked moments stay locked, back where they were.
    leavePaywall();
  } else {
    return false;
  }
  return true;
}

const NEW_ENTER = {
  e1(route, screen) {
    const s = loadSession();
    const input = screen.querySelector("[name=family]");
    input.value = s.familyDraft ?? s.family ?? familyFromSurname(s.last);
    screen.querySelector("[type=submit]").disabled = !input.value.trim();
    saveSession({ inOnboarding: true });
    if (route === "declined") {
      saveSession({ joinVia: null, joinPending: false });
      later(() => toast("The Johnsons declined your request. Name your own family, or join another way."), 300);
    }
  },
  e2(_, screen) {
    screen.querySelector(".pin-input").classList.remove("is-error");
    screen.querySelector("#pin-error").hidden = true;
  },
  e4() { paintCommunities(); },
  e5(_, screen) {
    const s = loadSession();
    const community = s.community || DEFAULT_COMMUNITY;
    screen.querySelector("[data-e5-title]").textContent = `Who lives at ${community}?`;
    const form = screen.querySelector("form");
    const draft = s.residentDraft || (s.resident ? { first: s.resident.first, last: s.resident.last } : { first: "", last: "" });
    form.first.value = draft.first;
    form.last.value = draft.last;
    form.checkResident?.();
  },
  e6(_, screen) {
    const r = careResident();
    const community = loadSession().community || DEFAULT_COMMUNITY;
    const p = pron(r);
    screen.querySelector("[data-e6-title]").textContent = `Is this ${r.first}?`;
    screen.querySelector("[data-e6-sub]").textContent = `One resident at ${community} has this name.`;
    screen.querySelector("[data-e6-initial]").textContent = r.first[0].toUpperCase();
    screen.querySelector("[data-e6-name]").textContent = `${r.first} ${r.last}`;
    screen.querySelector("[data-e6-room]").textContent = r.room || "";
    screen.querySelector("[data-e6-hint]").textContent = `Joining adds you to ${possessive(r.first)} family. What you share plays on ${p.pos} TV.`;
    screen.querySelector("[data-resident-join]").textContent = `Yes, Join ${possessive(r.first)} Family`;
    screen.querySelector("[data-e6-not]").textContent = `Not ${p.obj[0].toUpperCase() + p.obj.slice(1)} — Tell the Community`;
  },
  e7(_, screen) {
    const r = careResident();
    const community = loadSession().community || DEFAULT_COMMUNITY;
    const p = pron(r);
    screen.querySelector("[data-e7-sub]").textContent = `We couldn’t find ${r.first} yet, so we made ${p.pos} family for you and told ${community}.`;
    screen.querySelector("[data-e7-tv]").textContent = `Then ${possessive(r.first)} TV joins`;
    // The three steps appear one after another each time the screen opens.
    const rows = screen.querySelector(".info-rows");
    rows.classList.remove("is-revealing");
    void rows.offsetWidth;
    rows.classList.add("is-revealing");
    screen.querySelector("[data-e7-tv]").nextElementSibling.textContent = `${p.pos[0].toUpperCase() + p.pos.slice(1)} room TV and the community posts unlock.`;
  },
  f4(_, screen) {
    const n = lockedCount();
    screen.querySelector("[data-paywall-locked]").hidden = !n;
    screen.querySelector("[data-paywall-locked-text]").textContent = `${n === 1 ? "1 moment is" : `${n} moments are`} waiting. Subscribe to see ${n === 1 ? "it" : "them"} and send ${n === 1 ? "it" : "them"} to the TV.`;
  },
  home(route, screen) {
    // Reaching Home ends onboarding; a person without a family yet (e.g. deep link) gets an empty own family.
    saveSession({ inOnboarding: false });
    if (!families().length) ensureOwnFamily(familyFromSurname(loadSession().last) || "My family");
    renderHome(route, screen);
  },
  shared(_, screen) {
    const s = loadSession();
    const f = currentFamily();
    const m = s.lastShared || { photos: ["dinner"] };
    const tv = tvOnList(f)[0];
    screen.querySelector("[data-shared-photo]").src = photoSrc(m.photos[0]);
    screen.querySelector("[data-shared-title]").textContent = `Shared to ${f?.name || "your family"}`;
    screen.querySelector("[data-shared-sub]").textContent = tv
      ? (!unnamedTv(tv) && ownerOf(tv.name) ? `${ownerOf(tv.name)} will see it on the TV within a minute.` : "It’ll be on the TV within a minute.")
      : tvWaiting(f) ? `It plays as soon as ${tvWaiting(f).name} is connected.` : "It plays as soon as a TV is connected.";
    screen.querySelector("[data-last-free]").hidden = !(needsPaywall() && !lockedCount());
  },
  story(route) {
    story.id = STORIES[route] ? route : "g2";
    story.i = 0;
    story.remaining = STORY_MS;
    story.paused = false;
    storyScreen().classList.remove("is-paused");
    paintStory();
    storyPlay();
  },
  ...TAB_ENTER,
};

/* ---------- Toast ---------- */

let toastTimer;
function toast(text) {
  toastEl.textContent = text;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2600);
}

/* ---------- Router ---------- */

function go(id, { replace = false } = {}) {
  if (replace) location.replace("#" + id);
  else location.hash = id;
}

function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

const ENTER = {
  ...NEW_ENTER,
  c2(_, screen) {
    screen.querySelector("[data-sent-to]").textContent = `Sent to ${loadSession().phone || "your phone"}`;
  },
  a2(route) {
    // The same system prompt sits in both paths; path B continues to "Keep these".
    device.querySelector("[data-allow]").dataset.go = route === "b-a2" ? "b2" : "a3";
  },
  "all-photos"() {
    excludedDraft = new Set(loadSession().excluded || []);
    paintAllPhotos();
  },
  picker() { paintPicker(); },
  moment(_, screen) {
    const { picked = [], caption = "" } = loadSession();
    if (!picked.length) return go("picker", { replace: true });
    paintMomentPhotos(screen, picked);
    screen.querySelector("textarea").value = caption;
    paintCaptionCard(screen.querySelector("form"));
    // "Sharing to" shows the family named at sign-in (or the one picked on Home), and how many free uploads are left.
    const fam = currentFamily();
    const s = loadSession();
    screen.querySelector("[data-family-name]").textContent = fam?.name || s.family || "Your moments";
    const initial = screen.querySelector("[data-family-initial-share]");
    initial.textContent = fam ? (fam.name.replace(/^The /, "")[0] || "?").toUpperCase() : "";
    const left = freeUploadsLeft();
    screen.querySelector("[data-share-sub]").textContent = !noLimit()
      ? (left ? `${plural(left, "free upload")} left` : "Free uploads used")
      : fam && fam.members.length > 1 ? `${fam.members.length} members` : "Just you for now";
    // Where it will play: the family's TVs, or what happens when there isn't one yet.
    const tvLine = screen.querySelector("[data-share-tv]");
    const on = tvOnList(fam);
    const waiting = tvWaiting(fam);
    const locked = needsPaywall();
    tvLine.classList.toggle("is-locked", locked);
    tvLine.querySelector("span").textContent = locked ? "Arrives locked: subscribe to play it on the TV"
      : on.length > 1 ? `Plays on ${on.length} TVs`
      : on.length ? `Plays on ${unnamedTv(on[0]) ? "your TV" : on[0].name}`
      : waiting ? `Plays on ${waiting.name} once it’s connected`
      : fam?.tvs.length ? `Plays on ${fam.tvs[0].name} when it’s on`
      : "No TV yet: it plays once you connect one";
    resetMomentUpload();
  },
  b3(_, screen) {
    // The two cards rise in, then their little scenes start playing.
    const cards = screen.querySelector("[data-choice-cards]");
    cards.classList.remove("is-revealing");
    void cards.offsetWidth;
    cards.classList.add("is-revealing");
  },
  b4(_, screen) {
    // The steps play in order: number, text, then the line down to the next number.
    const list = screen.querySelector("[data-stepper]");
    list.classList.remove("is-playing");
    void list.offsetWidth;
    list.classList.add("is-playing");
  },
  b6(_, screen) {
    const t = setupText(loadSetup());
    screen.querySelector("[data-b6-title]").textContent = t.title;
    screen.querySelector("[data-message]").innerHTML =
      `<p>${t.greeting}</p><p>${t.steps.join("<br>")}</p><p>${t.sign}</p>`;
  },
};

function render() {
  const key = location.hash.slice(1);
  const entry = ENTRY[key || "opening"] || PRESETS[key];
  if (entry) { flowNavFrom = "#" + key; return go(entry(), { replace: true }); }
  const route = ROUTES.includes(location.hash.slice(1)) ? location.hash.slice(1) : "tv";
  const sectionId = SECTION_OF[route] || route;
  // The app opens: the bare link or #opening, scanning the TV's code (TV → sign in), an ad or the TV's small QR.
  // Always onto sign in, never onto Home (7 Dec, May).
  const opens = openingNext || (lastRoute === "tv" && route !== "tv");
  openingNext = false; lastRoute = route;
  if (!opens) stopOpening();

  timers.forEach((t) => { clearTimeout(t); clearInterval(t); });
  timers = [];
  if (sectionId !== "moment") clearTimeout(uploadTimer); // left New moment mid-upload: nothing is sent
  closeSheet();

  // Remember the journey so shared screens (sign in, photo prompt) continue the right way.
  if (route === "tv" || route === "a1") saveSession({ path: "a", joinVia: null });
  if (route === "b1") saveSession({ path: "b" });

  document.body.dataset.route = route;
  let current;
  document.querySelectorAll("[data-screen]").forEach((s) => {
    const on = s.dataset.screen === sectionId;
    if (s.closest(".device")) s.hidden = !on;
    if (on) current = s;
  });

  if (current.querySelector("[data-signin]")) resetSigningIn(current);
  current.querySelectorAll("[data-author]").forEach((el) => { el.textContent = fullName(); });
  ENTER[sectionId]?.(route, current);

  markFlowNav(route);

  // Forms put the cursor in their first field; other screens move focus to the heading.
  (current.querySelector("[data-autofocus]") || current.querySelector("h1"))?.focus({ preventScroll: true });
  if (opens) playOpening();
}

/* ---------- Review menu (wide screens): sections in journey order, search, the current one open ---------- */

const flowNav = document.querySelector(".flow-nav");
// A "Start as" link (or #ad, #opening…) stays marked on the screen it opened; moving on to a screen
// with its own link marks that one, and a screen with none keeps the last mark.
let flowNavFrom = null, flowNavMarked = null;

function markFlowNav(route) {
  if (!flowNav) return;
  const links = [...flowNav.querySelectorAll("a")];
  const find = (href) => links.find((a) => a.getAttribute("href") === href);
  const current = (flowNavFrom && find(flowNavFrom)) || find("#" + route) || flowNavMarked;
  flowNavFrom = null;
  flowNavMarked = current;
  links.forEach((a) => (a === current ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  flowNav.querySelectorAll(".flow-sec").forEach((sec) => sec.classList.toggle("has-current", !!current && sec.contains(current)));
  const sec = current?.closest(".flow-sec");
  if (!sec || flowNav.querySelector("[data-nav-search]").value) return;
  sec.open = true; // opens the stage you're on; the others stay as you left them
  const top = current.offsetTop - flowNav.offsetTop, view = flowNav.scrollTop;
  if (top < view + 80 || top > view + flowNav.clientHeight - 60) flowNav.scrollTop = top - flowNav.clientHeight / 3;
}

function initFlowNav() {
  if (!flowNav) return;
  const secs = [...flowNav.querySelectorAll(".flow-sec")];
  const search = flowNav.querySelector("[data-nav-search]");
  const allBtn = flowNav.querySelector("[data-nav-all]");
  // Each section shows how many links it holds.
  secs.forEach((sec) => {
    sec.querySelector("summary").insertAdjacentHTML("beforeend", `<span class="flow-sec-count">${sec.querySelectorAll("a").length}</span>`);
  });
  const syncAll = () => {
    const shown = secs.filter((s) => !s.hidden);
    allBtn.textContent = shown.every((s) => s.open) ? "Close All" : "Open All";
  };
  allBtn.addEventListener("click", () => {
    const open = allBtn.textContent === "Open All";
    secs.forEach((s) => { s.open = open; });
    syncAll();
  });
  secs.forEach((s) => s.addEventListener("toggle", syncAll));
  // Search: matches the code (A1), the words, or the link (#p-scan); sections with a match open.
  let before = null;
  search.addEventListener("input", () => {
    const q = search.value.trim().toLowerCase();
    if (q && !before) before = secs.map((s) => s.open);
    let any = false;
    secs.forEach((sec, i) => {
      let hits = 0;
      sec.querySelectorAll("a").forEach((a) => {
        const hit = !q || (a.textContent + " " + a.getAttribute("href")).toLowerCase().includes(q);
        a.hidden = !hit;
        hits += hit;
      });
      sec.querySelectorAll(".flow-sub").forEach((p) => { p.hidden = !!q; });
      sec.classList.toggle("is-miss", !!q && !hits);
      if (q) sec.open = hits > 0;
      else if (before) sec.open = before[i];
      if (hits && !sec.hidden) any = true;
    });
    if (!q) before = null;
    flowNav.querySelector("[data-nav-none]").hidden = any;
    syncAll();
  });
  search.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && search.value) { search.value = ""; search.dispatchEvent(new Event("input")); }
    if (e.key === "Enter") flowNav.querySelector(".flow-sec[open]:not([hidden]) a:not([hidden])")?.click();
  });
}

/* ---------- Opening (7 Dec): the spinning logo from the real app, over the first screen; a tap skips it ---------- */

let openingNext = false, lastRoute = null, opening = null;
const OPENING_HOLD = 5.3; // seconds: the lockup is done at 3.95 s and holds, as in the app, then fades onto the screen under it

function playOpening() {
  const host = device.querySelector("[data-opening]");
  if (!host || !window.TeaTimeOpening) return;
  stopOpening();
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  host.classList.remove("is-leaving");
  host.hidden = false;
  const run = TeaTimeOpening.mount(host.querySelector("[data-opening-stage]"));
  if (reduce) run.seek(TeaTimeOpening.END); // no motion: the finished logo and name, briefly
  let t2;
  const leave = () => {
    clearTimeout(t);
    host.classList.add("is-leaving");
    t2 = setTimeout(() => { host.hidden = true; run.cancel(); opening = null; }, 450);
  };
  const t = setTimeout(leave, (reduce ? 1.6 : OPENING_HOLD) * 1000);
  host.onclick = leave;
  opening = { stop() { clearTimeout(t); clearTimeout(t2); host.hidden = true; run.cancel(); } };
}

function stopOpening() { opening?.stop(); opening = null; }

/* ---------- Clicks ---------- */

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-go], [data-todo], [data-share], [data-push], [data-signin], [data-sheet-close], [data-sheet-confirm], [data-email-option], [data-back], [data-picker], [data-photos-found], [data-all-confirm], [data-pick-tile], [data-picker-photo], [data-picker-close], [data-picker-next], [data-tv-later], [data-tv-scan], [data-connect-close], [data-invite], [data-story], [data-story-close], [data-approve], [data-not-family], [data-resident-join], [data-care-continue], [data-subscribe], [data-not-now], [data-paywall-back], [data-community], [data-nav], [data-group-toggle], [data-switch-family], [data-like], [data-save], [data-more], [data-save-item], [data-save-confirm], [data-more-action], [data-confirm-yes], [data-overlay-close], [data-dismiss-nudge], [data-open-family], [data-connect-family], [data-share-pin], [data-leave-family], [data-delete-family], [data-mark-read], [data-send-all], [data-keep-all], [data-skip-photos], [data-ask-join], [data-shared-done], [data-upload-cancel], [data-toggle-members], [data-unlock], [data-tv-chip], [data-tv-add], [data-feed-tab], [data-name-tv]");
  if (!el) return;
  if (handleNewClick(el)) return;
  if (el.dataset.go) {
    closeOverlays();
    go(el.dataset.go);
  }
  else if (el.hasAttribute("data-picker")) openPicker();
  else if (el.hasAttribute("data-photos-found")) go(photosFound());
  else if (el.dataset.pickTile) {
    const id = el.dataset.pickTile;
    excludedDraft.has(id) ? excludedDraft.delete(id) : excludedDraft.add(id);
    paintAllPhotos();
  }
  else if (el.hasAttribute("data-all-confirm")) {
    saveSession({ excluded: [...excludedDraft] });
    loadSession().path === "b" ? keepAll() : sendAll();
  }
  else if (el.dataset.pickerPhoto) togglePickerPhoto(el.dataset.pickerPhoto);
  else if (el.hasAttribute("data-picker-close")) { saveSession({ picked: [] }); go(loadSession().pickerFrom || photosFound()); }
  else if (el.hasAttribute("data-picker-next")) go("moment");
  // Which TV / connect steps are shared by path B and row D; only where they finish differs.
  else if (el.hasAttribute("data-invite")) shareInvite();
  else if (el.dataset.signin) openSheet(el.dataset.signin);
  else if (el.hasAttribute("data-sheet-close")) closeSheet();
  else if (el.dataset.sheetConfirm) startSigningIn(el.dataset.sheetConfirm);
  else if (el.hasAttribute("data-back")) go(signInScreen());
  else if (el.hasAttribute("data-email-option")) {
    el.parentElement.querySelectorAll("[data-email-option]").forEach((o) => o.setAttribute("aria-checked", String(o === el)));
  }
  else if (el.dataset.todo) { closeOverlays(); toast(`Not in this build yet: ${el.dataset.todo}`); }
  else if (el.hasAttribute("data-share")) shareSetup();
});

// Share text through the phone's share sheet; copy it where there is none. Resolves true once it has gone out.
async function shareText(text, copiedMessage) {
  if (navigator.share) {
    try {
      await navigator.share({ text });
      return true;
    } catch {
      return false; // Closed the share sheet: stay put so they can try again.
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    toast(copiedMessage);
    return true;
  } catch {
    toast("Could not copy. Press and hold the message to copy it.");
    return false;
  }
}

async function shareSetup() {
  const t = setupText(loadSetup());
  const sent = await shareText(`${t.greeting}\n\n${t.steps.join("\n")}\n\n${t.sign}`, "Message copied. Paste it into WhatsApp or Messages.");
  if (!sent) return;
  tvSetupSent();
  saveSession({ inOnboarding: false });
  go("home");
}

async function shareInvite() {
  const sent = await shareText(
    `Join ${loadSession().family || "our family"} on TeaTime so you can send photos to the TV too. Family PIN: ${formatPin(FAMILY_PIN)}`,
    "Invite copied. Paste it into WhatsApp or Messages."
  );
  if (sent && navigator.share) toast("Invite sent");
}

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  closeSheet();
  const openOverlay = device.querySelector("[data-overlay]:not([hidden])");
  if (openOverlay) return closeOverlays();
  const menu = device.querySelector("[data-group-menu]:not([hidden]), [data-tv-menu]:not([hidden])");
  if (menu) { menu.hidden = true; device.querySelector("[data-tv-chip]")?.setAttribute("aria-expanded", "false"); return; }
  if (/^#(home-connect|home-sent|home-approve|families-add)$/.test(location.hash)) go(SECTION_OF[location.hash.slice(1)], { replace: true });
  if (/^#g[2-5]$/.test(location.hash)) closeStory();
});

buildGrids();
buildAllPhotos();
buildPicker();
initSetupForm();
initPhoneForms();
initMomentForm();
initFamilyForms();
initTabForms();
initStoryPlayer();
initSheetSwipe();
initFlowNav();
window.addEventListener("hashchange", render);
// Run once every deferred script (season.js too) has loaded.
document.addEventListener("DOMContentLoaded", render);

// TeaTime — the app's state after onboarding, Home built from it, and the four tabs.
// Figma has many Home frames; here there is one Home that shows what this person actually did:
// what they uploaded (everything, their own pick, nothing), which TV is on or waiting, which family they're in.

/* ---------- Families and moments ---------- */

const PHOTO_SET = ["newborn", "birthday", "beach", "dog", "roses", "dinner", "trophy", "drawing"];
const photoSrc = (p) => (p === "hero" ? "assets/hero-photo.png" : `assets/photo-${p}.png`);
const cycle = (list, n) => Array.from({ length: n }, (_, i) => list[i % list.length]);

// The demo family a second member joins (PIN, small QR, approval). Placeholder data.
function johnsonsFamily(role = "member") {
  return {
    id: "johnsons",
    name: "The Johnsons",
    forWhom: "Lisa",
    role,
    pin: FAMILY_PIN,
    members: [
      { first: "Sarah", last: "Johnson", rel: "Daughter", admin: true, moments: 14 },
      { first: "Tom", last: "Johnson", rel: "Grandson", moments: 3 },
      { first: "Ed", last: "Johnson", rel: "Son", moments: 9 },
      { first: "Priya", last: "Johnson", rel: "Daughter-in-law", moments: 9 },
    ],
    tvs: [{ name: "Lisa’s TV", place: "Lounge room", state: "on" }],
    moments: [
      { id: "j1", kind: "family", author: "Sarah Johnson", photos: cycle(PHOTO_SET, 9), meta: "25 December 2025 · 9 photos", caption: "", likes: 3, seen: "Seen on Lisa’s TV · 2h" },
      { id: "j2", kind: "family", author: "Ed Johnson", photos: ["dinner", "roses", "trophy"], meta: "24 December 2025 · 3 photos", caption: "Sunday lunch with everyone 🥂", likes: 1 },
      { id: "j3", kind: "family", author: "Priya Johnson", photos: ["drawing", "dog"], meta: "20 December 2025 · 2 photos", caption: "Fridge art from Lily", likes: 2 },
    ],
  };
}

function nanFamily() {
  return {
    id: "nan",
    name: "Nan’s place",
    forWhom: "Nan",
    role: "member",
    pin: "905118",
    members: [{ first: "Joan", last: "Smith", rel: "Mother", admin: true, moments: 11 }, { first: "Bev", last: "Smith", rel: "Sister", moments: 6 }, { first: "Max", last: "Smith", rel: "Nephew", moments: 2 }, { first: "Ann", last: "Smith", rel: "Aunt", moments: 4 }, { first: "Kim", last: "Smith", rel: "Cousin", moments: 1 }],
    tvs: [{ name: "Nan’s TV", place: "Lounge", state: "on" }],
    moments: [{ id: "n1", kind: "family", author: "Bev Smith", photos: ["roses", "dinner", "dog", "beach", "trophy"], meta: "Yesterday · 5 photos", caption: "Afternoon tea at Nan’s ☕", likes: 4 }],
  };
}

const me = () => ({ first: loadSession().first || "Me", last: loadSession().last || "" });
const meName = () => `${me().first} ${me().last}`.trim();
const families = () => loadSession().families || [];
function currentFamily() {
  const s = loadSession();
  const list = s.families || [];
  return list.find((f) => f.id === s.familyId) || list[0] || null;
}
function saveFamilies(list, familyId) {
  saveSession({ families: list, familyId: familyId ?? loadSession().familyId ?? list[0]?.id ?? null });
}
function updateFamily(id, patch) {
  const list = families().map((f) => (f.id === id ? { ...f, ...(typeof patch === "function" ? patch(f) : patch) } : f));
  saveFamilies(list);
}
// The person's own family, made on E1 (or for the resident on E6 / E7). Created once, renamed later.
function ensureOwnFamily(name, extra = {}) {
  const list = families();
  const own = list.find((f) => f.id === "own");
  if (own) {
    updateFamily("own", { name, ...extra });
  } else {
    list.push({ id: "own", name, forWhom: "", role: "admin", pin: "260418", members: [{ ...me(), rel: "", admin: true, isMe: true }], tvs: [], moments: [], ...extra });
    saveFamilies(list, "own");
  }
  saveSession({ familyId: "own" });
}
function joinFamily(fam) {
  const list = families().filter((f) => f.id !== fam.id);
  fam.members = [...fam.members, { ...me(), rel: "", isMe: true }];
  list.push(fam);
  saveFamilies(list, fam.id);
}
const isMineMoment = (m) => m.kind === "bulk" || m.kind === "own";
const tvOnList = (f) => (f?.tvs || []).filter((t) => t.state === "on");
const tvWaiting = (f) => (f?.tvs || []).find((t) => t.state === "waiting");
const ownerOf = (tvName) => (tvName || "").replace(/’s TV$/, "");
// The TV names itself (30 Nov contract): right after connecting it asks "Who's watching?" (`naming`). Until a name is
// typed there, or given on the phone, it is a "New TV" ("Lounge room TV" is the older demo name for the same thing).
const NEW_TV = "New TV";
// A name the family gave it on the phone ("Mum’s TV" from a set-up message) shows until the TV is named.
const unnamedTv = (t) => !!t && (t.name === NEW_TV || t.name === "Lounge room TV");
const tvSub = (t) => t.state === "waiting" ? "Waiting for the code" : t.naming ? "Asking “Who’s watching?”" : unnamedTv(t) ? "Not named yet" : null;

// Add a moment the person made to the current family (newest first).
// Locked moments: uploaded after the 3 free ones, waiting for a subscription.
const lockedCount = () => families().reduce((n, f) => n + f.moments.filter((m) => m.locked).length, 0);
function unlockAll() {
  const n = lockedCount();
  saveFamilies(families().map((f) => ({ ...f, moments: f.moments.map((m) => (m.locked ? { ...m, locked: false } : m)) })), loadSession().familyId);
  return n;
}
function openPaywall() {
  saveSession({ paywallFrom: (location.hash.slice(1) || "home").replace(/^p-.*/, "home") });
  go("f4");
}

function addMyMoment(m) {
  const f = currentFamily();
  if (!f) return;
  updateFamily(f.id, (fam) => ({ moments: [{ id: `m${Date.now()}`, author: meName(), likes: 0, ...m }, ...fam.moments] }));
}

/* ---------- Events → notifications and push banners ---------- */

function addEvent(e) {
  const events = loadSession().events || [];
  saveSession({ events: [{ id: `e${Date.now()}${Math.random().toString(16).slice(2, 6)}`, at: Date.now(), unread: true, ...e }, ...events] });
}
const unreadCount = () => (loadSession().events || []).filter((e) => e.unread).length;
function queuePush(text, go) { saveSession({ push: { text, go: go || null } }); }

/* ---------- Things that happen over time (stand-ins for the other phone / TV) ---------- */

// Bulk "Send now" (or the TV joining with photos waiting): count them in, then they're all on the TV.
function startBulkUpload() {
  const f = currentFamily();
  const bulk = f?.moments.find((m) => m.kind === "bulk");
  if (!bulk) return;
  saveSession({ uploading: { total: bulk.count, done: Math.min(38, bulk.count) } });
}

// Which TV / Scan the TV's code: the TV in front of them pairs itself.
function connectTvHere() {
  const f = currentFamily();
  if (!f) return;
  updateFamily(f.id, { tvs: [{ name: NEW_TV, place: "Lounge room", state: "on", naming: true }] });
  addEvent({ kind: "tv", text: "<b>Your TV</b> is connected. It’s asking who’s watching.", icon: "tv" });
  if (f.moments.some((m) => m.kind === "bulk")) startBulkUpload();
  else if (f.moments.length) saveSession({ inviteNudge: true });
}

// Set-up message sent: that TV is waiting until someone types the code on it.
function tvSetupSent() {
  const { who } = loadSetup();
  const f = currentFamily();
  if (!f) return;
  const name = who.trim() ? `${who.trim()}’s TV` : "Their TV";
  updateFamily(f.id, { tvs: [{ name, place: "", state: "waiting", who: who.trim() }] });
}

/* ---------- Home ---------- */

let homeTrackObserver = null;
const RINGS_AFTER_MS = 3000; // upload finished → the first Memories ring
const RING_STAGGER_MS = 450; // then one more every 0.45 s (matches .story-btn delays in styles.css)

function homeStatus(f) {
  const s = loadSession();
  if (s.uploading) return { text: `Adding ${s.uploading.done} of ${s.uploading.total} photos` };
  if (s.joinPending) return { text: "Waiting for Sarah" };
  const waiting = tvWaiting(f);
  if (waiting) return { text: `Waiting for ${waiting.who ? possessive(waiting.who) : "their"} TV` };
  if (f && !f.tvs.length && f.moments.length) return { text: "Waiting for a TV", toTv: true };
  return null;
}

function tvChip(f) {
  const s = loadSession();
  const on = tvOnList(f);
  const paired = (f?.tvs || []).filter((t) => t.state !== "waiting");
  if (s.uploading && on.length) return { label: "TV on", on: true };
  if (paired.length > 1 && on.length < paired.length) return { label: `${on.length} of ${paired.length} TVs on`, on: on.length > 0 };
  if (on.length > 1) return { label: `${on.length} TVs on`, on: true };
  if (on.length === 1) return { label: unnamedTv(on[0]) ? "TV on" : `${on[0].name} on`, on: true };
  if (paired.length) return { label: paired.length > 1 ? "TVs off" : "TV off", on: false };
  return { label: "No TV yet", on: false, toTv: true };
}

// The chip's popup: every TV in the family with its state, then Send a moment now / Add new TV.
function tvMenuMarkup(f) {
  const rows = (f?.tvs || []).map((t) => {
    const sub = tvSub(t) || (t.state === "on" ? `On · ${t.seen || "seen just now"}` : `Off · ${t.seen || "last seen yesterday"}`);
    return `
      <div class="tv-menu-row">
        <img src="assets/icon-tv-small.svg" alt="" width="22" height="22">
        <span class="tv-menu-text"><b>${escapeHtml(t.name)}</b><span>${sub}</span></span>
        <span class="tv-dot is-${t.state}" aria-label="${t.state}"></span>
      </div>`;
  }).join("");
  return `${rows || `<p class="tv-menu-empty">No TV yet. Add one so moments play on the big screen.</p>`}
    <div class="tv-menu-actions">
      <button class="btn btn-primary" type="button" data-picker>Send a Moment Now</button>
      <button class="btn btn-accent-outline" type="button" data-tv-add><span class="plus-mask" aria-hidden="true"></span>Add New TV</button>
    </div>`;
}

// A locked moment: blurred cover, a lock to tap (→ paywall), who and when — nothing else until they subscribe.
function lockedSlideMarkup(m) {
  const n = m.count || m.photos.length;
  return `
    <article class="moment-slide is-locked" data-moment="${m.id}" aria-label="Locked moment, ${n} photos" aria-roledescription="moment">
      <img class="feed-photo locked-photo" src="${photoSrc(m.photos[0])}" alt="" decoding="async">
      <div class="feed-shade"></div>
      <div class="locked-center">
        <button class="lock-btn" type="button" data-unlock aria-label="Unlock this moment"><span class="lock-icon" aria-hidden="true"></span></button>
        <p class="locked-title">Locked moment</p>
        <p class="locked-sub">You’ve used your 3 free uploads. Subscribe to see it and send it to the TV.</p>
        <button class="btn btn-white locked-cta" type="button" data-unlock>Unlock</button>
      </div>
      <div class="caption-panel">
        <div class="author-row">
          <span class="avatar-ring">${loadSession().provider ? `<img src="assets/avatar-me.png" alt="">` : `<span class="avatar-initial">${escapeHtml(m.author[0] || "?")}</span>`}</span>
          <span class="author"><span class="author-name">${escapeHtml(m.author)}</span><span class="author-meta">${escapeHtml(m.meta)}</span></span>
        </div>
        <p class="seen-on locked-note"><span class="lock-icon is-small" aria-hidden="true"></span>Not on the TV yet</p>
      </div>
    </article>`;
}

function slideMarkup(m, i, f) {
  if (m.locked) return lockedSlideMarkup(m);
  const n = m.count || m.photos.length;
  const photos = m.photos.length >= n ? m.photos.slice(0, n) : cycle(m.photos, Math.min(n, 12));
  const mine = isMineMoment(m);
  const caption = m.caption
    ? `<p class="caption">${escapeHtml(m.caption)}</p>`
    : mine ? `<button class="caption" type="button" data-edit-moment>${m.kind === "bulk" ? "Three months in one go — add a caption" : "Add a caption"}</button>` : "";
  const shown = Math.min(photos.length, 12);
  return `
    <article class="moment-slide" data-moment="${m.id}" aria-label="${escapeHtml(m.author)}, ${n} photos" aria-roledescription="moment">
      <div class="moment-track" data-track>
        ${photos.slice(0, shown).map((p, k) => `<img class="feed-photo" src="${photoSrc(p)}" alt="" ${i === 0 && k === 0 ? "" : 'loading="lazy"'} decoding="async">`).join("")}
      </div>
      <div class="feed-shade"></div>
      <p class="glass-pill right" data-count>1 / ${n}</p>
      ${m.kind === "bulk" ? `
      <div class="stories${loadSession().ringsIntro ? " is-waiting" : ""}" aria-label="Memories made from this moment">
        ${typeof seasonOn === "function" && seasonOn() ? `<button class="story-btn" type="button" data-story="g4"><span class="story-ring story-ring-xmas"><img src="assets/photo-dinner.png" alt=""></span><span class="story-label">Christmas</span></button>` : ""}
        <button class="story-btn" type="button" data-story="g2"><span class="story-ring"><img src="assets/story-cover-timeline.png" alt=""></span><span class="story-label">Timeline</span></button>
        ${m.events && typeof aiEventRings === "function" ? aiEventRings(m) : `<button class="story-btn" type="button" data-story="g3"><span class="story-ring"><img src="assets/story-cover-place.png" alt=""></span><span class="story-label">Daylesford</span></button>`}
      </div>` : ""}
      ${n > 1 ? `<span class="pagination${n <= 3 ? " dots-3" : ""}" data-dots aria-hidden="true"></span>` : ""}
      <div class="action-rail">
        <button type="button" data-like aria-pressed="${!!m.liked}"><span class="rail-heart" aria-hidden="true"></span><span data-like-count>${(m.likes || 0) + (m.liked ? 1 : 0)}</span><span class="sr-only"> likes</span></button>
        <button type="button" aria-label="Comments" data-comments><img src="assets/icon-message-circle.svg" alt="">${commentCount(m) ? `<span>${commentCount(m)}</span>` : ""}</button>
        <button type="button" data-save><img src="assets/icon-download.svg" alt="">Save</button>
        <button type="button" aria-label="More" data-more><img src="assets/icon-more-horizontal.svg" alt=""></button>
      </div>
      <div class="caption-panel">
        <div class="author-row"${!mine && m.kind === "family" && f?.members?.some((x) => `${x.first} ${x.last}`.trim() === m.author) ? ` role="button" tabindex="0" data-person="${escapeHtml(m.author)}"` : ""}>
          <span class="avatar-ring">${mine && loadSession().provider ? `<img src="assets/avatar-me.png" alt="">` : `<span class="avatar-initial">${escapeHtml(m.author[0] || "?")}</span>`}</span>
          <span class="author"><span class="author-name">${escapeHtml(m.author)}</span><span class="author-meta">${escapeHtml(m.meta)}</span></span>
        </div>
        ${caption}
        ${m.seen ? `<p class="seen-on"><img src="assets/icon-tv-small.svg" alt="" width="14" height="14">${escapeHtml(m.seen)}</p>` : ""}
      </div>
    </article>`;
}

// Demo posts from the care community (activities team, kitchen…), shown on the Community tab once linked.
function communityPosts(fam) {
  const c = fam.community;
  return [
    { id: "c1", kind: "community", author: c, meta: "Activities team · 2 hrs ago", photos: ["roses", "drawing"], count: 2, caption: "Garden club planted the spring roses this morning 🌹", likes: 12 },
    { id: "c2", kind: "community", author: c, meta: "Kitchen · Yesterday", photos: ["dinner"], count: 1, caption: "Sunday roast in the dining room. Thank you to everyone who joined!", likes: 18 },
    { id: "c3", kind: "community", author: c, meta: "Activities team · 3 days ago", photos: ["birthday", "trophy"], count: 2, caption: "Happy 90th, Joan! Cake and a quiz trophy for the winners.", likes: 25 },
  ];
}

function renderHome(route, screen) {
  const s = loadSession();
  const f = currentFamily();
  const list = families();
  const multi = (f?.members.length || 1) > 1;
  screen.querySelector("[data-home-title]").textContent = multi ? f.name : "Your moments";
  // Care community members: My Families / Community switch replaces the title row.
  const care = list.find((x) => x.community);
  const view = care && s.homeFeed === "community" ? "community" : "families";
  const sw = screen.querySelector("[data-feed-switch]");
  sw.hidden = !care;
  sw.querySelectorAll("[data-feed-tab]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.feedTab === view)));
  screen.classList.toggle("has-switch", !!care);
  screen.classList.toggle("is-community", view === "community");
  screen.querySelector(".home-title-row").hidden = !!care;
  const chip = tvChip(f);
  const chipEl = screen.querySelector("[data-tv-chip]");
  chipEl.innerHTML = `<img src="assets/status-dot-${chip.on ? "green" : "grey"}.svg" alt="">${escapeHtml(chip.label)}`;
  // Tappable in every state: no TV → Which TV; otherwise the family screen with its TVs.
  chipEl.setAttribute("aria-label", f && f.tvs.length ? `${chip.label}. See your TVs` : "No TV yet. Connect a TV");
  screen.querySelector("[data-members]").textContent = care
    ? `·  ${f.name}${multi ? ` · ${f.members.length} members` : ""}`
    : multi ? `·  ${f.members.length} members` : "·  Just you";
  screen.querySelector("[data-group-toggle]").hidden = false;

  // Feed or empty state (Community: the care community's posts, or the locked note while it's pending)
  const moments = (view === "community" ? (care.communityStatus === "linked" ? communityPosts(care) : []) : f?.moments || []).filter((m) => !isHiddenMoment(m));
  const feed = screen.querySelector("[data-feed]");
  screen.classList.toggle("is-empty", !moments.length);
  screen.querySelector("[data-home-empty]").hidden = !!moments.length || view === "community";
  const locked = screen.querySelector("[data-community-locked]");
  locked.hidden = view !== "community" || !!moments.length;
  if (!locked.hidden) {
    locked.querySelector("[data-locked-title]").textContent = `Waiting for ${care.community}`;
    locked.querySelector("[data-locked-body]").textContent = `Their posts show here once they confirm ${care.forWhom || "your resident"} lives there. You can share moments with your family meanwhile.`;
  }
  feed.innerHTML = moments.map((m, i) => slideMarkup(m, i, f)).join("");
  feed.scrollTop = 0;
  initTracks(feed);

  // Status pill (uploading / waiting) or the invite nudge once a TV is on and it's just you
  const status = homeStatus(f);
  const pill = screen.querySelector("[data-home-pill]");
  const nudge = screen.querySelector("[data-nudge]");
  // D5: once a TV joins after they shared, invite the family (TV first, family second).
  const showNudge = !status && moments.length && tvOnList(f).length && !multi && s.inviteNudge && !s.inviteDismissed;
  nudge.hidden = !showNudge;
  screen.classList.toggle("has-nudge", !!showNudge);
  pill.hidden = !status || !moments.length || view === "community";
  if (status) {
    pill.textContent = status.text;
    pill.disabled = !status.toTv;
  }

  // Group menu
  screen.querySelector("[data-group-menu]").innerHTML = `
    ${list.map((fam) => `<button type="button" role="menuitemradio" aria-checked="${fam.id === f?.id}" data-switch-family="${fam.id}">${escapeHtml(fam.name)}${fam.id === f?.id ? `<img src="assets/icon-check.svg" alt="" width="16" height="16">` : ""}</button>`).join("")}
    <button type="button" role="menuitem" class="group-create" data-go="family-new">+  Create a Family Group</button>`;
  screen.querySelector("[data-group-menu]").hidden = true;
  screen.querySelector("[data-group-toggle]").setAttribute("aria-expanded", "false");
  screen.querySelector("[data-tv-menu]").hidden = true;
  chipEl.setAttribute("aria-expanded", "false");

  // Sheets over Home: each shows only on its own route
  screen.querySelectorAll("[data-home-sheet]").forEach((sh) => { sh.hidden = sh.dataset.homeSheet !== route; });
  closeOverlays(screen);

  // Push banner waiting to be shown
  const push = screen.querySelector("[data-push]");
  push.classList.remove("is-shown");
  if (s.push && route === "home") {
    screen.querySelector("[data-push-body]").textContent = s.push.text;
    push.dataset.pushGo = s.push.go || "";
    later(() => push.classList.add("is-shown"), 350);
    later(() => { if (!push.dataset.pushGo) push.classList.remove("is-shown"); }, 6500);
    saveSession({ push: null });
  }

  paintNav(screen, "home");
  runHomeTimers(route, screen);
}

// Horizontal swipe inside a moment: counter "k / N" and the dots follow.
function initTracks(feed) {
  feed.querySelectorAll("[data-track]").forEach((track) => {
    const slide = track.closest(".moment-slide");
    const total = Number(slide.querySelector("[data-count]").textContent.split("/ ")[1]) || track.children.length;
    const paint = () => {
      const k = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
      slide.querySelector("[data-count]").textContent = `${Math.min(k + 1, total)} / ${total}`;
      const dots = slide.querySelector("[data-dots]");
      if (dots) dots.style.setProperty("--dot-x", `${12 * Math.min(k, dots.classList.contains("dots-3") ? 2 : 4)}px`);
    };
    track.addEventListener("scroll", paint, { passive: true });
  });
}

function runHomeTimers(route, screen) {
  const s = loadSession();
  if (s.uploading) {
    const tick = setInterval(() => {
      const u = loadSession().uploading;
      if (!u) return clearInterval(tick);
      const done = Math.min(u.total, u.done + 3);
      saveSession({ uploading: { ...u, done } });
      const pill = screen.querySelector("[data-home-pill]");
      pill.textContent = `Adding ${done} of ${u.total} photos`;
      if (done >= u.total) {
        clearInterval(tick);
        later(() => {
          saveSession({ uploading: null });
          renderHome(location.hash.slice(1) || "home", screen);
        }, 900);
      }
    }, 110);
    timers.push(tick);
  }
  // A new bulk moment's Memories rings: hidden while its photos go in, then 3 s after the last one they arrive one by one.
  // Leaving Home before then keeps them waiting for the next visit.
  if (s.ringsIntro && !s.uploading && route === "home") {
    later(() => {
      saveSession({ ringsIntro: false });
      screen.querySelectorAll(".stories.is-waiting").forEach((el) => el.classList.remove("is-waiting"));
    }, RINGS_AFTER_MS);
  }
  const waiting = tvWaiting(currentFamily());
  if (waiting && route === "home") {
    // In real life this happens whenever the other TV types the code.
    later(() => {
      const f = currentFamily();
      updateFamily(f.id, { tvs: f.tvs.map((t) => (t.state === "waiting" ? { ...t, state: "on", naming: true } : t)) });
      addEvent({ kind: "tv", text: `<b>${waiting.name}</b> is connected`, icon: "tv" });
      queuePush(setupText(loadSetup()).push);
      if (f.moments.some((m) => m.kind === "bulk")) startBulkUpload();
      else if (f.moments.length) saveSession({ inviteNudge: true });
      renderHome("home", screen);
    }, 5000);
  }
  // The person in front of the TV types their name on "Who's watching?" (in real life whenever they do).
  if (route === "home" && currentFamily()?.tvs.some((t) => t.naming)) later(() => tvNamedItself(screen), 6000);
  if (s.joinPending && route === "home") {
    // Stand-in for the admin tapping Approve on their phone.
    later(() => {
      saveSession({ joinPending: false });
      joinFamily(johnsonsFamily("member"));
      addEvent({ kind: "person", who: "Sarah", text: "<b>Sarah</b> approved your request. You’re in The Johnsons" });
      seedFamilyEvents();
      queuePush("Sarah said yes. You’re in The Johnsons.");
      renderHome("home", screen);
    }, 5000);
  }
}

// The TV was named on the TV: every phone now says "Lisa's TV", and whoever connected it is told it's ready.
// Repaints the chip and shows the banner in place, so the photos counting in on Home carry on.
function tvNamedItself(screen, typed) {
  const f = currentFamily();
  const tv = f?.tvs.find((t) => t.naming);
  if (!tv) return;
  // Demo: a TV set up by message is someone else's (Lisa types her name); a TV scanned in front of you is your own.
  typed = typed || (tv.who ? "Lisa" : me().first);
  const name = `${typed}’s TV`;
  updateFamily(f.id, { tvs: f.tvs.map((t) => (t.naming && t.name === tv.name ? { ...t, name, naming: false, who: typed } : t)) });
  const n = f.moments.reduce((sum, m) => sum + (m.count || m.photos.length), 0);
  const more = n ? ` Your ${n} moments are on it.` : "";
  addEvent({ kind: "tv", icon: "tv", text: `<b>${escapeHtml(name)}</b> is ready.${more}` });
  if (!screen?.isConnected || location.hash.slice(1) !== "home") return queuePush(`${name} is ready.${more}`);
  const chip = tvChip(currentFamily());
  screen.querySelector("[data-tv-chip]").innerHTML = `<img src="assets/status-dot-${chip.on ? "green" : "grey"}.svg" alt="">${escapeHtml(chip.label)}`;
  const push = screen.querySelector("[data-push]");
  screen.querySelector("[data-push-body]").textContent = `${name} is ready.${more}`;
  push.dataset.pushGo = "";
  push.classList.add("is-shown");
  later(() => push.classList.remove("is-shown"), 6000);
  paintNav(screen, "home");
}

// Name this TV from the phone (when it was skipped on the TV, or to change it): "{first name}’s TV".
function openNameTv(familyId, index) {
  const f = families().find((x) => x.id === familyId);
  const tv = f?.tvs[index];
  if (!tv) return;
  openOverlay("name-tv", (layer) => {
    const form = layer.querySelector("form");
    form.dataset.family = familyId;
    form.dataset.index = index;
    form.first.value = unnamedTv(tv) ? "" : ownerOf(tv.name);
    layer.querySelector("[data-name-tv-sub]").textContent = tv.naming
      ? "It’s asking “Who’s watching?” on the TV right now. You can name it here instead."
      : "Whose TV is it? Their name shows on everyone’s phone, and the TV greets them with it.";
    paintNameTv(form);
  });
  device.querySelector('[data-overlay="name-tv"] input').focus({ preventScroll: true });
}
const typedFirst = (v) => v.trim().replace(/[’']s\s+TV$/i, "").replace(/[’']s$/i, "").trim();
function paintNameTv(form) {
  const first = typedFirst(form.first.value);
  form.querySelector("[data-name-tv-preview]").textContent = first ? `Shows as ${first}’s TV` : "Shows as “…’s TV”";
  form.querySelector("[type=submit]").disabled = !first;
}

// What a family member's notifications look like once they're in a family with others.
function seedFamilyEvents() {
  if (loadSession().seededFamilyEvents) return;
  saveSession({ seededFamilyEvents: true });
  [
    { kind: "person", who: "Ed", text: "<b>Ed</b> joined The Johnsons", ago: "Yesterday, 6:40 pm", unread: false },
    { kind: "person", who: "Tom", text: "<b>Tom</b> shared 3 new photos to The Johnsons", ago: "Yesterday, 2:15 pm", thumb: "dinner", unread: false },
    { kind: "person", who: "Priya", text: "<b>Priya</b> commented: ‘Lovely day for it!’", ago: "3 hrs ago", thumb: "roses" },
  ].reverse().forEach(addEvent);
}

/* ---------- Home overlays: group menu, More sheet, Save sheet, confirm ---------- */

function closeOverlays(scope = device) {
  scope.querySelectorAll("[data-overlay]").forEach((o) => { o.hidden = true; });
}

function openOverlay(name, fill) {
  const layer = device.querySelector(`[data-overlay="${name}"]`);
  fill?.(layer);
  layer.hidden = false;
  layer.querySelector("button")?.focus({ preventScroll: true });
}

// Hidden on this phone only (Hide, Report): a moment, everything from a person, or from a care community.
function isHiddenMoment(m) {
  const h = loadSession().hidden || {};
  return (h.moments || []).includes(m.id) || (h.people || []).includes(m.author) || (h.communities || []).includes(m.author);
}
const commentCount = (m) => (typeof commentsFor === "function" ? commentsFor(m).reduce((n, c) => n + 1 + (c.replies || []).length, 0) : 0);

function momentById(id) {
  return currentFamily()?.moments.find((m) => m.id === id);
}

function openMoreSheet(id) {
  const m = momentById(id);
  if (!m) return;
  const mine = isMineMoment(m);
  const others = families().filter((f) => f.id !== currentFamily().id);
  openOverlay("more", (layer) => {
    layer.dataset.moment = id;
    layer.querySelectorAll("[data-mine-only]").forEach((b) => { b.hidden = !mine; });
    layer.querySelector("[data-share-other]").hidden = !mine || !others.length;
  });
}

let saveDraft = new Set();
function openSaveSheet(id) {
  const m = momentById(id);
  if (!m) return;
  const items = (m.photos.length >= 4 ? m.photos : cycle(m.photos, Math.min(4, m.count || m.photos.length))).slice(0, 4);
  saveDraft = new Set(items.map((_, i) => i).slice(0, Math.min(2, items.length)));
  openOverlay("save", (layer) => {
    layer.querySelector("[data-save-grid]").innerHTML = items.map((p, i) => `
      <button class="save-item" type="button" aria-pressed="${saveDraft.has(i)}" data-save-item="${i}" aria-label="Photo ${i + 1}">
        <img src="${photoSrc(p)}" alt=""><span class="pick-tick"></span>
      </button>`).join("");
    paintSaveSheet(layer, items.length);
  });
}
function paintSaveSheet(layer, total) {
  layer.querySelectorAll("[data-save-item]").forEach((b) => b.setAttribute("aria-pressed", String(saveDraft.has(Number(b.dataset.saveItem)))));
  const n = saveDraft.size;
  layer.querySelector("[data-save-sub]").textContent = `Choose what to keep · ${n} of ${total} selected`;
  const btn = layer.querySelector("[data-save-confirm]");
  btn.textContent = n ? `Save ${n} ${n === 1 ? "Item" : "Items"}` : "Choose What to Save";
  btn.disabled = !n;
}

let confirmAction = null;
function confirmSheet({ title, body, action, danger, cancel = "Cancel", onConfirm }) {
  confirmAction = onConfirm;
  openOverlay("confirm", (layer) => {
    layer.querySelector("[data-confirm-title]").textContent = title;
    layer.querySelector("[data-confirm-body]").textContent = body;
    layer.querySelector("[data-confirm-no]").textContent = cancel;
    const yes = layer.querySelector("[data-confirm-yes]");
    yes.textContent = action;
    yes.classList.toggle("btn-danger", !!danger);
    yes.classList.toggle("btn-primary", !danger);
  });
}

/* ---------- Bottom nav (shared by Home and the tabs) ---------- */

function navMarkup() {
  return `
    <nav class="nav-pill" aria-label="Main">
      <button class="nav-item" type="button" aria-label="Home" data-nav="home"><span class="nav-icon nav-icon-home-tab" aria-hidden="true"></span></button>
      <button class="nav-item" type="button" aria-label="Families" data-nav="families"><span class="nav-icon nav-icon-users" aria-hidden="true"></span></button>
      <button class="nav-share" type="button" aria-label="Share a moment" data-picker><img src="assets/icon-plus.svg" alt=""></button>
      <button class="nav-item" type="button" aria-label="Notifications" data-nav="notifications"><span class="nav-icon nav-icon-bell" aria-hidden="true"></span><span class="nav-unread" data-nav-unread hidden></span></button>
      <button class="nav-item" type="button" aria-label="Profile" data-nav="profile"><span class="nav-icon nav-icon-user" aria-hidden="true"></span></button>
    </nav>`;
}

function paintNav(screen, active) {
  screen.querySelectorAll("[data-nav]").forEach((b) => {
    if (b.dataset.nav === active) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
  const unread = unreadCount();
  screen.querySelectorAll("[data-nav-unread]").forEach((d) => { d.hidden = !unread || active === "notifications"; });
  const bell = screen.querySelector('[data-nav="notifications"]');
  bell?.setAttribute("aria-label", unread ? `Notifications, ${unread} unread` : "Notifications");
}

/* ---------- Tabs: Families, a family, edit, create; Notifications; Profile ---------- */

// A different soft tint per person so members are easy to tell apart.
// Pastel discs with a dark initial (like the reference and the TV family cards).
const TINTS = ["#d9c8ff", "#ffd1dc", "#c9ecff", "#cdf2d5", "#ffe2bf", "#f3d1ff"];
const tintFor = (name) => TINTS[[...(name || "?")].reduce((n, c) => n + c.charCodeAt(0), 0) % TINTS.length];
const memberDisc = (m, cls = "") => `<span class="member-disc ${cls}" style="background:${tintFor(m.first)}">${escapeHtml((m.first[0] || "?").toUpperCase())}</span>`;
// How many moments a person has shared here: the demo number, or counted from the feed.
const momentsBy = (f, m) => m.moments ?? f.moments.filter((x) => x.author === `${m.first} ${m.last}`.trim() || (m.isMe && isMineMoment(x))).length;
const familyInitial = (f) => (f.name.replace(/^The /, "")[0] || "?").toUpperCase();
// Family PINs are 6 digits, shown as two groups of three (482 917).
const formatPin = (pin) => String(pin).replace(/^(\d{3})(\d{3})$/, "$1 $2");
const tvCountText = (f) => (f.tvs.length ? plural(f.tvs.length, "TV") : "No TV yet");

function familyRow(f, attrs) {
  return `
    <button class="list-row" type="button" ${attrs}>
      <span class="row-avatar"><span class="avatar-disc is-pastel" style="background:${tintFor(f.name)}">${familyInitial(f)}</span>${tvOnList(f).length ? `<span class="row-tv-dot"></span>` : ""}</span>
      <span class="row-text"><span class="row-title">${escapeHtml(f.name)}</span>
        <span class="row-sub">${f.forWhom ? `For ${escapeHtml(f.forWhom)} · ` : ""}${plural(f.members.length, "member")} · ${tvCountText(f)}</span>
        <span class="row-sub">${f.role === "admin" ? "Admin" : "Member"} · PIN ${formatPin(f.pin)}</span></span>
      <img src="assets/icon-chevron-right.svg" alt="" width="20" height="20">
    </button>`;
}

const TAB_ENTER = {
  families(route, screen) {
    const list = families();
    screen.querySelector("[data-families-list]").innerHTML = list.length
      ? list.map((f) => familyRow(f, `data-open-family="${f.id}"`)).join("")
      : `<p class="empty-note">No family yet. Join one with a PIN or start your own.</p>`;
    screen.querySelector("[data-add-sheet]").hidden = route !== "families-add";
    paintNav(screen, "families");
  },
  family(_, screen) {
    const f = families().find((x) => x.id === loadSession().familyView) || currentFamily();
    if (!f) return go("families", { replace: true });
    saveSession({ familyView: f.id });
    screen.querySelector("[data-family-title]").textContent = f.name;
    screen.querySelector("[data-family-edit]").hidden = f.role !== "admin";
    // Members leave from the family screen itself: a Leave icon where admins see Edit (9 Dec, May).
    screen.querySelector("[data-family-leave]").hidden = f.role === "admin";
    screen.querySelector("[data-family-counts]").textContent = [f.forWhom ? `For ${f.forWhom}` : "", plural(f.members.length, "member"), tvCountText(f)].filter(Boolean).join(" · ");
    // Who's in the family at a glance: up to five faces, then "+N".
    const stackMembers = [...f.members].sort((x, y) => (y.admin ? 1 : 0) - (x.admin ? 1 : 0));
    screen.querySelector("[data-family-stack]").innerHTML = stackMembers.slice(0, 5).map((m) => memberDisc(m, "is-stack")).join("")
      + (f.members.length > 5 ? `<span class="member-disc is-stack is-more">+${f.members.length - 5}</span>` : "");
    // TVs: one grouped card, a row per TV with its state, and "Add a TV" at the end.
    screen.querySelector("[data-tv-label]").textContent = f.tvs.length > 1 ? `TVs · ${f.tvs.length}` : "TV";
    // A paired TV can be named (or renamed) here by tapping its row. No "Name it" button (9 Dec, May): "Not named yet" and a chevron say it.
    screen.querySelector("[data-family-tvs]").innerHTML = f.tvs.map((t, i) => {
      const tag = t.state === "waiting" ? "div" : "button";
      const attrs = tag === "button" ? ` type="button" data-name-tv="${i}" aria-label="${escapeHtml(t.name)}. ${unnamedTv(t) ? "Name this TV" : "Rename this TV"}"` : "";
      const end = tag === "button" && unnamedTv(t)
        ? `<img src="assets/icon-chevron-right.svg" alt="" width="18" height="18">`
        : `<span class="state-pill ${t.state === "on" ? "is-on" : "is-waiting"}">${t.state === "on" ? "On" : t.state === "off" ? "Off" : "Waiting"}</span>`;
      return `
        <${tag} class="group-row"${attrs}>
          <span class="row-icon is-glass"><img src="assets/icon-tv.svg" alt="" width="20" height="20"></span>
          <span class="row-text"><span class="row-title">${escapeHtml(t.name)}</span><span class="row-sub">${escapeHtml(tvSub(t) || (t.state === "on" ? (t.place || "Playing now") : `Off · ${t.seen || "last seen yesterday"}`))}</span></span>
          ${end}
        </${tag}>`;
    }).join("") + `
        <button class="group-row group-add" type="button" data-connect-family="${f.id}">
          <span class="row-icon is-add"><img src="assets/icon-plus.svg" alt="" width="18" height="18"></span>
          <span class="row-text"><span class="row-title">${f.tvs.length ? "Add another TV" : "Connect a TV"}</span>${f.tvs.length ? "" : `<span class="row-sub">So moments play on the big screen</span>`}</span>
        </button>`;

    // Members: first four, then "Show all N" (expands in place). You first, admins next.
    const sorted = [...f.members].sort((x, y) => (y.isMe ? 2 : y.admin ? 1 : 0) - (x.isMe ? 2 : x.admin ? 1 : 0));
    const expanded = loadSession().membersOpen === f.id;
    const shown = expanded ? sorted : sorted.slice(0, 4);
    screen.querySelector("[data-members-label]").textContent = `Members · ${f.members.length}`;
    screen.querySelector("[data-family-members]").innerHTML = shown.map((m) => `
      <button class="group-row" type="button" data-person="${escapeHtml(`${m.first} ${m.last}`.trim())}"${m.isMe ? " data-person-me" : ""}>
        <span class="member-avatar">${memberDisc(m)}${m.admin ? `<span class="admin-badge" title="Admin"><img src="assets/icon-star.svg" alt="" width="10" height="10"></span>` : ""}</span>
        <span class="row-text"><span class="row-title">${escapeHtml(`${m.first} ${m.last}`.trim())}${m.isMe ? ` <span class="you-tag">(You)</span>` : ""}</span>
          <span class="row-sub">${[m.rel, m.admin ? "Admin" : "", (momentsBy(f, m) ? plural(momentsBy(f, m), "moment") : "No moments yet")].filter(Boolean).join(" · ")}</span></span>
        <img src="assets/icon-chevron-right.svg" alt="" width="18" height="18">
      </button>`).join("") + (f.members.length > 4 ? `
      <button class="group-row group-more" type="button" data-toggle-members="${f.id}" aria-expanded="${expanded}">
        ${expanded ? "Show fewer" : `Show all ${f.members.length} members`}
      </button>` : "");
    screen.querySelector("[data-family-pin]").innerHTML = String(f.pin).split("").map((d) => `<span>${escapeHtml(d)}</span>`).join("");
  },
  "family-edit"(_, screen) {
    const f = families().find((x) => x.id === loadSession().familyView) || currentFamily();
    if (!f) return go("families", { replace: true });
    const form = screen.querySelector("form");
    form.name.value = f.name;
    form.forWhom.value = f.forWhom || "";
    screen.querySelector("[data-edit-initial]").textContent = familyInitial(f);
    screen.querySelector("[data-for-hint]").textContent = `Shown as ‘For ${f.forWhom || "…"}’ on the family screen and in the TV greeting.`;
    const deleteSub = screen.querySelector("[data-delete-sub]");
    if (deleteSub) deleteSub.textContent = f.tvs.length ? `Removes it for all ${plural(f.members.length, "member")} and unpairs ${f.tvs.map((t) => t.name).join(" and ")}. This can’t be undone.` : `Removes it for all ${plural(f.members.length, "member")}. This can’t be undone.`;
    screen.querySelector("[data-delete-block]").hidden = f.role !== "admin";
    // Save only lights up once something has changed.
    form.dataset.original = JSON.stringify([f.name, f.forWhom || ""]);
    form.querySelector("[type=submit]").disabled = true;
  },
  "family-new"(_, screen) {
    const form = screen.querySelector("form");
    form.name.value = "";
    screen.querySelector("[data-new-initial]").textContent = "?";
    form.querySelector("[type=submit]").disabled = true;
  },
  notifications(_, screen) {
    const events = loadSession().events || [];
    const unread = events.filter((e) => e.unread).length;
    const badge = screen.querySelector("[data-unread-badge]");
    badge.hidden = !unread;
    badge.textContent = unread;
    screen.querySelector("[data-notifications-empty]").hidden = !!events.length;
    const groups = [["Today", events.filter((e) => !e.ago || /min|hr|now/.test(e.ago))], ["Earlier", events.filter((e) => e.ago && !/min|hr|now/.test(e.ago))]];
    screen.querySelector("[data-notifications-list]").innerHTML = groups.filter(([, l]) => l.length).map(([label, l]) => `
      <p class="list-label">${label}</p>
      ${l.map((e) => `
        <div class="note-row${e.unread ? " is-unread" : ""}" data-event="${e.id || ""}"${e.go === "f4" ? (lockedCount() ? " data-unlock role=\"button\" tabindex=\"0\"" : "") : e.go ? ` data-go="${e.go}" role="button" tabindex="0"` : ""}>
          ${e.icon ? `<span class="note-icon"><span class="mask-icon" style="--icon:url(assets/icon-${e.icon}.svg)"></span></span>` : `<span class="avatar-disc">${escapeHtml((e.who || "T")[0])}</span>`}
          <span class="note-text">${e.tag ? `<span class="note-tag">${escapeHtml(e.tag)}</span>` : ""}<span class="note-body">${e.text}</span><span class="note-time">${e.ago || timeAgo(e.at)}</span></span>
          ${e.thumb ? `<img class="note-thumb" src="${photoSrc(e.thumb)}" alt="">` : ""}
        </div>`).join("")}`).join("");
    paintNav(screen, "notifications");
  },
  profile(_, screen) {
    const s = loadSession();
    const list = families();
    const mine = list.flatMap((f) => f.moments.filter(isMineMoment));
    screen.querySelector("[data-profile-name]").textContent = meName();
    screen.querySelector("[data-profile-avatar]").innerHTML = s.provider
      ? `<img src="assets/avatar-me.png" alt="">`
      : `<span class="avatar-disc avatar-disc-lg">${escapeHtml(me().first[0] || "?")}</span>`;
    screen.querySelector("[data-profile-families-count]").textContent = list.length;
    screen.querySelector("[data-profile-families]").innerHTML = list.length
      ? list.map((f) => `
        <button class="family-chip" type="button" data-open-family="${f.id}">
          <span class="family-chip-disc" style="background:${tintFor(f.name)}">${familyInitial(f)}</span>
          <span class="family-chip-text"><span>${escapeHtml(f.name)}</span><small class="${f.role === "admin" ? "is-owner" : ""}">${f.role === "admin" ? "Owner" : "Member"}</small></span>
        </button>`).join("")
      : `<p class="empty-note">No family yet.</p>`;
    // Memories appear once they have uploaded anything (everything at once or their own pick).
    const hasStories = mine.length > 0;
    screen.querySelector("[data-profile-stories]").hidden = !hasStories;
    const photos = mine.flatMap((m) => (m.photos.length >= (m.count || 0) ? m.photos : cycle(m.photos, Math.min(m.count || m.photos.length, 9))).map((p) => ({ p, locked: !!m.locked })));
    screen.querySelector("[data-profile-moments-count]").textContent = mine.reduce((n, m) => n + (m.count || m.photos.length), 0);
    screen.querySelector("[data-profile-grid]").innerHTML = photos.length
      ? photos.slice(0, 9).map(({ p, locked }) => locked
        ? `<button class="grid-locked" type="button" data-unlock aria-label="Locked photo. Unlock"><img src="${photoSrc(p)}" alt="" loading="lazy" decoding="async"><span class="lock-icon is-small" aria-hidden="true"></span></button>`
        : `<img src="${photoSrc(p)}" alt="" loading="lazy" decoding="async">`).join("")
      : `<div class="moments-empty"><p>Moments you share show here.</p><button class="btn btn-white" type="button" data-picker>Share a Moment</button></div>`;
    paintNav(screen, "profile");
  },
};

function timeAgo(at) {
  const min = Math.round((Date.now() - (at || Date.now())) / 60000);
  return min < 1 ? "Just now" : min < 60 ? `${min} min ago` : `${Math.round(min / 60)} ${Math.round(min / 60) === 1 ? "hr" : "hrs"} ago`;
}

/* ---------- Clicks on Home and the tabs ---------- */

function handleHomeClick(el, e) {
  const screen = el.closest("[data-screen]");
  if (el.hasAttribute("data-unlock")) {
    openPaywall();
  } else if (el.hasAttribute("data-tv-chip")) {
    // The chip opens the TV list (or Which TV when there is none yet).
    const f = currentFamily();
    if (!f || !f.tvs.length) { saveSession({ path: loadSession().path || "d" }); return go("b3"), true; }
    const menu = screen.querySelector("[data-tv-menu]");
    screen.querySelector("[data-group-menu]").hidden = true;
    if (menu.hidden) menu.innerHTML = tvMenuMarkup(f);
    menu.hidden = !menu.hidden;
    el.setAttribute("aria-expanded", String(!menu.hidden));
  } else if (el.hasAttribute("data-tv-add")) {
    const f = currentFamily();
    if (f) saveSession({ familyId: f.id });
    saveSession({ path: loadSession().path || "d" });
    go("b3");
  } else if (el.dataset.feedTab) {
    saveSession({ homeFeed: el.dataset.feedTab });
    renderHome("home", screen);
  } else if (el.dataset.nav) {
    if (location.hash.slice(1) === "notifications" && el.dataset.nav !== "notifications") markAllRead();
    go(el.dataset.nav);
  } else if (el.hasAttribute("data-group-toggle")) {
    screen.querySelector("[data-tv-menu]").hidden = true;
    const menu = screen.querySelector("[data-group-menu]");
    menu.hidden = !menu.hidden;
    el.setAttribute("aria-expanded", String(!menu.hidden));
    if (!menu.hidden) menu.querySelector("button")?.focus();
  } else if (el.dataset.switchFamily) {
    saveSession({ familyId: el.dataset.switchFamily });
    renderHome("home", screen);
  } else if (el.hasAttribute("data-like")) {
    const id = el.closest("[data-moment]").dataset.moment;
    const f = currentFamily();
    if (f) updateFamily(f.id, (fam) => ({ moments: fam.moments.map((m) => (m.id === id ? { ...m, liked: !m.liked } : m)) }));
    // Community posts aren't stored in the family: the heart just toggles on screen.
    const m = momentById(id);
    const liked = m ? !!m.liked : el.getAttribute("aria-pressed") !== "true";
    const base = m ? m.likes || 0 : Number(el.querySelector("[data-like-count]").textContent) - (el.getAttribute("aria-pressed") === "true" ? 1 : 0);
    el.setAttribute("aria-pressed", String(liked));
    el.querySelector("[data-like-count]").textContent = base + (liked ? 1 : 0);
  } else if (el.hasAttribute("data-save")) {
    openSaveSheet(el.closest("[data-moment]").dataset.moment);
  } else if (el.hasAttribute("data-more")) {
    openMoreSheet(el.closest("[data-moment]").dataset.moment);
  } else if (el.dataset.saveItem !== undefined) {
    const i = Number(el.dataset.saveItem);
    saveDraft.has(i) ? saveDraft.delete(i) : saveDraft.add(i);
    paintSaveSheet(el.closest("[data-overlay]"), el.closest("[data-overlay]").querySelectorAll("[data-save-item]").length);
  } else if (el.hasAttribute("data-save-confirm")) {
    closeOverlays();
    toast(`Saved ${plural(saveDraft.size, "item")} to your phone`);
  } else if (el.dataset.moreAction) {
    const layer = el.closest("[data-overlay]");
    const id = layer.dataset.moment;
    closeOverlays();
    const act = el.dataset.moreAction;
    if (act === "save") openSaveSheet(id);
    else if (act === "copy") shareText(`https://teatime.app/m/${id}`, "Link copied");
    else if (act === "share-other") {
      const other = families().find((f) => f.id !== currentFamily().id);
      const m = momentById(id);
      updateFamily(other.id, (fam) => ({ moments: [{ ...m, id: `${m.id}-${other.id}` }, ...fam.moments] }));
      toast(`Shared to ${other.name}`);
    } else if (act === "delete") {
      confirmSheet({
        title: "Delete this moment?", body: `It will be removed from the feed and from ${tvOnList(currentFamily())[0]?.name || "the TV"} for everyone in ${currentFamily()?.name || "the family"}.`, action: "Delete", cancel: "Keep It", danger: true,
        onConfirm: () => {
          const f = currentFamily();
          updateFamily(f.id, (fam) => ({ moments: fam.moments.filter((m) => m.id !== id) }));
          renderHome("home", device.querySelector('[data-screen="home"]'));
          toast("Moment deleted");
        },
      });
    }
  } else if (el.hasAttribute("data-confirm-yes")) {
    closeOverlays();
    const fn = confirmAction;
    confirmAction = null;
    fn?.();
  } else if (el.hasAttribute("data-overlay-close")) {
    closeOverlays();
  } else if (el.hasAttribute("data-dismiss-nudge")) {
    saveSession({ inviteDismissed: true });
    renderHome("home", screen);
  } else if (el.dataset.openFamily) {
    saveSession({ familyView: el.dataset.openFamily });
    go("family");
  } else if (el.dataset.toggleMembers) {
    const open = loadSession().membersOpen === el.dataset.toggleMembers;
    saveSession({ membersOpen: open ? null : el.dataset.toggleMembers });
    TAB_ENTER.family("family", screen);
  } else if (el.dataset.connectFamily) {
    saveSession({ familyId: el.dataset.connectFamily, path: "d" });
    go("b3");
  } else if (el.hasAttribute("data-share-pin")) {
    const f = families().find((x) => x.id === loadSession().familyView) || currentFamily();
    shareText(`Join ${f.name} on TeaTime so you can send photos to the TV too. Family PIN: ${formatPin(f.pin)}`, "PIN copied. Paste it into WhatsApp or Messages.");
  } else if (el.hasAttribute("data-leave-family") || el.hasAttribute("data-delete-family")) {
    const f = families().find((x) => x.id === loadSession().familyView) || currentFamily();
    const del = el.hasAttribute("data-delete-family");
    confirmSheet({
      title: del ? `Delete ${f.name}?` : `Leave ${f.name}?`,
      body: del
        ? `It’s removed for all ${plural(f.members.length, "member")}${f.tvs.length ? ` and ${f.tvs.map((t) => t.name).join(" and ")} ${f.tvs.length > 1 ? "are" : "is"} unpaired` : ""}. This can’t be undone.`
        : "You stop seeing its moments and TV. Ask for the PIN to come back.",
      action: del ? "Delete Family" : "Leave Family",
      danger: true,
      onConfirm: () => {
        const rest = families().filter((x) => x.id !== f.id);
        saveFamilies(rest, rest[0]?.id ?? null);
        go("families");
        toast(del ? `${f.name} deleted` : `You left ${f.name}`);
      },
    });
  } else if (el.dataset.nameTv) {
    openNameTv(loadSession().familyView || currentFamily()?.id, Number(el.dataset.nameTv));
  } else if (el.hasAttribute("data-mark-read")) {
    markAllRead();
    TAB_ENTER.notifications("notifications", screen);
  } else {
    return false;
  }
  return true;
}

function markAllRead() {
  saveSession({ events: (loadSession().events || []).map((e) => ({ ...e, unread: false })) });
}

function initTabForms() {
  const edit = document.getElementById("family-edit-form");
  edit.addEventListener("input", () => {
    const changed = JSON.stringify([edit.name.value.trim(), edit.forWhom.value.trim()]) !== edit.dataset.original;
    edit.querySelector("[type=submit]").disabled = !changed || !edit.name.value.trim();
    device.querySelector("[data-for-hint]").textContent = `Shown as ‘For ${edit.forWhom.value.trim() || "…"}’ on the family screen and in the TV greeting.`;
    device.querySelector("[data-edit-initial]").textContent = (edit.name.value.replace(/^The /, "")[0] || "?").toUpperCase();
  });
  edit.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = loadSession().familyView || currentFamily()?.id;
    if (!edit.name.value.trim()) return edit.name.focus();
    updateFamily(id, { name: edit.name.value.trim(), forWhom: edit.forWhom.value.trim() });
    go("family", { replace: true });
    toast("Family updated");
  });
  const nameTv = document.getElementById("name-tv-form");
  nameTv.addEventListener("input", () => paintNameTv(nameTv));
  nameTv.addEventListener("submit", (e) => {
    e.preventDefault();
    const first = typedFirst(nameTv.first.value);
    if (!first) return nameTv.first.focus();
    const name = `${first}’s TV`;
    const index = Number(nameTv.dataset.index);
    updateFamily(nameTv.dataset.family, (fam) => ({ tvs: fam.tvs.map((t, k) => (k === index ? { ...t, name, naming: false, who: first } : t)) }));
    closeOverlays();
    TAB_ENTER.family("family", device.querySelector('[data-screen="family"]'));
    toast(`Saved. It’s ${name} now.`);
  });
  const create = document.getElementById("family-new-form");
  create.addEventListener("input", () => {
    create.querySelector("[type=submit]").disabled = !create.name.value.trim();
    device.querySelector("[data-new-initial]").textContent = (create.name.value.replace(/^The /, "")[0] || "?").toUpperCase();
  });
  create.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = create.name.value.trim();
    if (!name) return;
    const id = `f${Date.now()}`;
    const list = families();
    list.push({ id, name, forWhom: "", role: "admin", pin: String(100000 + Math.floor(Math.random() * 900000)), members: [{ ...me(), rel: "", admin: true, isMe: true }], tvs: [], moments: [] });
    saveFamilies(list, id);
    saveSession({ familyView: id });
    go("family", { replace: true });
    toast(`${name} created`);
  });
}

/* ---------- Scenario presets (review list "Start as…") ---------- */

// Each preset fills in the choices a person would have made, then opens the screen it leads to.
function freshState(extra = {}) {
  sessionStorage.removeItem(SESSION_KEY);
  saveSession({ path: "a", first: "May", last: "Johnson", provider: "google", uploads: 0, events: [], families: [], ...extra });
}
function bulkMoment() {
  return { kind: "bulk", photos: cycle(PHOTO_SET, 8), count: TOTAL_FOUND, meta: `${TOTAL_FOUND} photos · Aug – Oct 2026`, caption: "" };
}
const PRESETS = {
  "p-bulk": () => { freshState(); ensureOwnFamily("The Johnsons", { tvs: [{ name: "Lisa’s TV", place: "Lounge room", state: "on" }] }); addMyMoment(bulkMoment()); saveSession({ uploads: 1 }); return "home"; },
  "p-arriving": () => { PRESETS["p-bulk"](); startBulkUpload(); return "home"; },
  "p-own": () => { freshState(); ensureOwnFamily("The Johnsons", { tvs: [{ name: "Lisa’s TV", place: "Lounge room", state: "on" }] }); addMyMoment({ kind: "own", photos: ["birthday", "beach", "dog", "dinner", "trophy", "drawing"], count: 6, meta: "Just now · 6 photos", caption: "Lily’s 6th birthday 🎂" }); saveSession({ uploads: 1 }); return "home"; },
  "p-waiting-mum": () => { freshState({ path: "b" }); saveSetup({ who: "Mum", tv: "Google TV" }); ensureOwnFamily("The Johnsons"); addMyMoment(bulkMoment()); tvSetupSent(); saveSession({ uploads: 1 }); return "home"; },
  "p-skipped": () => { freshState({ path: "d" }); ensureOwnFamily("The Johnsons"); return "home"; },
  "p-no-tv": () => { freshState({ path: "d" }); ensureOwnFamily("The Johnsons"); addMyMoment({ kind: "own", photos: ["roses", "dinner", "dog"], count: 3, meta: "Just now · 3 photos", caption: "" }); saveSession({ uploads: 1, connectSeen: true }); return "home"; },
  "p-invite": () => { PRESETS["p-no-tv"](); updateFamily("own", { tvs: [{ name: "Lounge room TV", place: "Lounge room", state: "on" }] }); saveSession({ inviteNudge: true }); return "home"; },
  "p-joined": () => { freshState({ path: "b", first: "Tom", last: "Nguyen" }); joinFamily(johnsonsFamily("member")); seedFamilyEvents(); queuePush("You’ve joined The Johnsons. Their moments are playing on Lisa’s TV."); return "home"; },
  "p-asked": () => { freshState({ path: "b", first: "Tom", last: "Nguyen", joinVia: "tvqr" }); ensureOwnFamily("The Nguyens"); saveSession({ joinPending: true }); return "home-sent"; },
  "p-admin": () => {
    freshState();
    const fam = johnsonsFamily("admin");
    fam.members = [{ ...me(), rel: "Daughter", admin: true, isMe: true }, ...fam.members.filter((m) => m.first !== "Sarah" && m.first !== "Tom")];
    saveFamilies([fam], "johnsons");
    seedFamilyEvents();
    return "home-approve";
  },
  "p-two": () => {
    freshState();
    const j = johnsonsFamily("admin");
    j.members = [{ ...me(), rel: "Daughter", admin: true, isMe: true, moments: 14 }, ...j.members.filter((m) => m.first !== "Sarah")];
    j.tvs = [{ name: "Lisa’s TV", place: "Lounge room", state: "on", seen: "seen 2 min ago" }, { name: "Mum’s TV", place: "Bedroom", state: "off", seen: "last seen yesterday" }];
    const nan = nanFamily();
    nan.members.push({ ...me(), rel: "Granddaughter", isMe: true });
    saveFamilies([j, nan], "johnsons");
    seedFamilyEvents();
    addEvent({ kind: "person", who: "Lisa", text: "<b>Lisa</b> saw your photo on the big screen", thumb: "newborn" });
    return "home";
  },
  "p-care": () => {
    freshState({ path: "b", community: "Cheltenham Manor" });
    ensureOwnFamily("Margaret’s family", { forWhom: "Margaret", community: "Cheltenham Manor", communityStatus: "linked", tvs: [{ name: "Margaret’s TV", place: "Room 12", state: "on", seen: "seen 2 min ago" }] });
    addMyMoment({ kind: "own", photos: ["roses", "dinner", "dog"], count: 3, meta: "Just now · 3 photos", caption: "" });
    saveSession({ uploads: 1, connectSeen: true });
    return "home";
  },
  "p-care-pending": () => {
    freshState({ path: "b", community: "Cheltenham Manor" });
    ensureOwnFamily("Margaret’s family", { forWhom: "Margaret", community: "Cheltenham Manor", communityStatus: "pending" });
    saveSession({ homeFeed: "community", connectSeen: true });
    return "home";
  },
  // The TV names itself: connected, asking "Who's watching?" on the TV, then it becomes Lisa’s TV with a notification.
  "p-tv-naming": () => { freshState({ path: "b" }); ensureOwnFamily("The Johnsons"); addMyMoment(bulkMoment()); saveSession({ uploads: 1 }); connectTvHere(); saveSession({ uploading: null }); return "home"; },
  // Skipped on the TV, so it has no name: name it from the family screen.
  "p-tv-unnamed": () => { freshState({ path: "b" }); ensureOwnFamily("The Johnsons", { tvs: [{ name: NEW_TV, place: "Lounge room", state: "on" }] }); addMyMoment(bulkMoment()); saveSession({ uploads: 1, familyView: "own" }); return "family"; },
  "p-paywall": () => { PRESETS["p-bulk"](); saveSession({ uploads: 3 }); return "home"; },
  "p-locked": () => {
    PRESETS["p-bulk"]();
    addMyMoment({ kind: "own", photos: ["beach", "dog", "drawing"], count: 3, meta: "Just now · 3 photos", caption: "Beach day with the kids", locked: true });
    saveSession({ uploads: 4 });
    addEvent({ kind: "plan", text: "1 moment is locked in <b>The Johnsons</b>. Subscribe to see it and send it to the TV.", icon: "lock", go: "f4" });
    return "home";
  },
};

// The TV list closes on a tap anywhere outside it (the chip itself toggles it).
document.addEventListener("click", (e) => {
  const menu = document.querySelector("[data-tv-menu]:not([hidden])");
  if (!menu || menu.contains(e.target) || e.target.closest("[data-tv-chip]")) return;
  menu.hidden = true;
  document.querySelector("[data-tv-chip]")?.setAttribute("aria-expanded", "false");
}, true);

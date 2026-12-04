// TeaTime — AI bulk upload (4 Dec, OpenProject #3156; from Peter's 16 and 25 Nov discussions).
// Layer 1, the first upload: after photo access (A2) the scan finds the family's best photos (people, events; never
// screenshots or documents) and groups them into events, each with a caption TeaTime wrote. They appear one by one
// as they're found, and every event can be changed or left out before it is sent. It's still ONE bulk moment (upload 1).
// Layer 2, later uploads: TeaTime asks who's in the photos, then suggests new photos of those people (uploads 2 and 3).
// The scan, the captions and the suggestions are simulated; see UX.md "AI bulk upload".
(() => {
  const STEP_MS = 850; // one event found every ~second
  const LEFT_OUT = 214; // screenshots, receipts and documents the scan skipped

  // Newest first, as the scan finds them. 128 photos in all (the demo's number; Peter's "best 100" to confirm).
  const EVENTS = [
    { id: "torquay", ai: "First swim of the season", plain: "Torquay, VIC · October", when: "18 October", short: "Torquay", n: 18, photos: ["beach", "dog", "trophy", "birthday", "dinner", "drawing"] },
    { id: "footy", ai: "Grand final day 🏉", plain: "27 September 2026", when: "27 September", short: "Footy", n: 12, photos: ["trophy", "dinner", "beach", "dog", "roses", "birthday"] },
    { id: "daylesford", ai: "A weekend in Daylesford", plain: "Daylesford, VIC · August", when: "16 – 17 August", short: "Daylesford", n: 14, photos: ["hero", "roses", "dog", "dinner", "beach", "trophy"] },
    { id: "biscuit", ai: "Walks with Biscuit", plain: "Brighton, VIC · July – October", when: "July – October", short: "Biscuit", n: 11, photos: ["dog", "beach", "hero", "roses", "trophy", "drawing"] },
    { id: "noah", ai: "Welcome home, Noah", plain: "June 2026", when: "2 – 9 June", short: "Noah", n: 26, photos: ["newborn", "roses", "birthday", "dinner", "drawing", "dog"] },
    { id: "lily", ai: "Lily turns 7 🎂", plain: "Brighton, VIC · 14 May", when: "14 May", short: "Lily’s 7th", n: 22, photos: ["birthday", "dinner", "drawing", "roses", "trophy", "newborn"] },
    { id: "dinners", ai: "Sunday dinners at Mum’s", plain: "Hampton, VIC · May – October", when: "May – October", short: "Dinners", n: 16, photos: ["dinner", "roses", "birthday", "newborn", "dog", "drawing"] },
    { id: "art", ai: "Lily’s fridge gallery", plain: "May – October 2026", when: "May – October", short: "Fridge art", n: 9, photos: ["drawing", "birthday", "trophy", "newborn", "dinner", "roses"] },
  ];
  const byId = (id) => EVENTS.find((e) => e.id === id);

  // The faces TeaTime sees most (cropped from the demo photos).
  const FACES = [
    { id: "lily", photo: "birthday", pos: "48% 28%", n: 41 },
    { id: "noah", photo: "newborn", pos: "50% 45%", n: 26 },
    { id: "f3", photo: "dinner", pos: "35% 30%", n: 19 },
    { id: "f4", photo: "trophy", pos: "55% 25%", n: 12 },
  ];
  // Suggestions for uploads 2, 3 (and on: from the 4th they arrive locked, as any upload does).
  const SUGGESTIONS = [
    { faces: ["lily", "noah"], photos: ["birthday", "beach", "dog", "drawing", "trophy", "newborn", "roses", "dinner"], caption: (who) => (who ? `${who} at the park` : "Out and about") },
    { faces: ["f3"], photos: ["dinner", "roses", "birthday", "dog", "beach", "drawing"], caption: (who) => (who ? `Sunday lunch with ${who}` : "Sunday lunch") },
    { faces: ["lily"], photos: ["drawing", "birthday", "trophy", "beach", "dog"], caption: (who) => (who ? `${possessive(who)} week` : "This week") },
  ];

  const and = (list) => (list.length < 2 ? list[0] || "" : `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`);
  const scanState = () => loadSession().scan || null;
  const saveScan = (patch) => saveSession({ scan: { mode: "ai", found: 0, edits: {}, ...scanState(), ...patch } });
  const editOf = (id) => (scanState()?.edits || {})[id] || {};
  const saveEdit = (id, patch) => { const s = scanState(); saveScan({ edits: { ...s.edits, [id]: { ...editOf(id), ...patch } } }); };
  const keptOf = (e) => (editOf(e.id).dropped ? 0 : e.n - (editOf(e.id).out || []).length);
  const foundEvents = () => EVENTS.slice(0, scanState()?.found || 0);
  const scanDone = () => { const s = scanState(); return !!s && (s.mode === "empty" || s.found >= EVENTS.length); };
  const changed = () => Object.values(scanState()?.edits || {}).some((x) => x.dropped || (x.out || []).length);
  const keptTotal = () => foundEvents().reduce((n, e) => n + keptOf(e), 0);
  const captionOf = (e) => { const c = editOf(e.id).caption; return c != null ? c : scanState()?.mode === "plain" ? "" : e.ai; };
  const ownPhotoSrc = (p) => (p === "hero" ? "assets/hero-photo.png" : `assets/photo-${p}.png`);

  /* ---------- A3 / B2: the scan, then the events it found ---------- */

  function eventCard(e, isNew) {
    const ed = editOf(e.id);
    const cap = captionOf(e);
    const kept = keptOf(e);
    return `
      <button class="scan-event${ed.dropped ? " is-dropped" : ""}${isNew ? " is-new" : ""}" type="button" data-scan-event="${e.id}">
        <span class="scan-cover"><img src="${ownPhotoSrc(e.photos[1])}" alt="" decoding="async"><img src="${ownPhotoSrc(e.photos[0])}" alt="" decoding="async"></span>
        <span class="scan-text">
          <span class="scan-title">${escapeHtml(cap || e.plain)}</span>
          <span class="scan-meta">${ed.dropped ? "Left out · tap to put back" : `${cap ? `${e.when} · ` : ""}${plural(kept, "photo")}${kept < e.n ? ` of ${e.n}` : ""}`}</span>
        </span>
        <img class="scan-chevron" src="assets/icon-chevron-right.svg" alt="" width="20" height="20">
      </button>`;
  }

  function paintScan(screen, newest) {
    const s = scanState();
    const b = s.mode !== "empty" && loadSession().path === "b";
    const title = screen.querySelector("[data-scan-title]");
    const sub = screen.querySelector("[data-scan-sub]");
    const list = screen.querySelector("[data-scan]");
    const primary = screen.querySelector("[data-send-all], [data-keep-all]");
    const pick = screen.querySelector("[data-picker]");
    primary.hidden = s.mode === "empty";
    pick.classList.toggle("btn-primary", s.mode === "empty");
    pick.classList.toggle("btn-tertiary", s.mode !== "empty");

    if (s.mode === "empty") {
      title.innerHTML = "No family<br>photos yet";
      sub.textContent = "TeaTime looks for photos with people from the last 12 months, and didn’t find any. Pick some yourself, or skip for now.";
      list.innerHTML = "";
      return;
    }
    const found = foundEvents();
    const done = scanDone();
    const count = found.reduce((n, e) => n + e.n, 0);
    if (!done) {
      title.innerHTML = "Finding your<br>best moments";
      sub.textContent = "Photos with people, from the last 12 months. Screenshots and documents are left out.";
    } else {
      title.innerHTML = `${keptTotal()} photos<br>from your year`;
      sub.textContent = s.mode === "plain"
        ? `${plural(found.length, "event")}, grouped by date and place. Tap one to add a caption or leave photos out.`
        : `${plural(found.length, "event")}, each with a caption. Tap one to change it.${b ? " Saved until a TV is connected." : ""}`;
    }
    list.innerHTML = `
      ${!done ? `
        <div class="scan-progress" role="status">
          <span class="scan-bar"><span style="width:${Math.max(6, (found.length / EVENTS.length) * 100)}%"></span></span>
          <span class="scan-count">${found.length ? `Found ${count} photos in ${plural(found.length, "event")}` : "Looking through your photos…"}</span>
        </div>` : ""}
      ${s.mode === "plain" ? `<p class="scan-note">No connection, so no captions yet. They’re added when you’re back online.</p>` : ""}
      <div class="scan-list">${found.map((e) => eventCard(e, e.id === newest)).join("")}</div>
      ${!done ? `<p class="scan-note">You can leave this screen. TeaTime keeps looking.</p>`
        : `<button class="scan-left-out" type="button" data-left-out>Left out ${LEFT_OUT} screenshots, receipts and documents. <span>See them</span></button>`}`;

    const verb = b ? "Keep" : "Send";
    const kept = keptTotal();
    primary.disabled = !done || !kept;
    primary.textContent = !done ? "Finding moments…" : !kept ? "Nothing to send" : changed() ? `${verb} ${kept} photos` : b ? "Keep these" : "Send now";
  }

  function runScan(screen) {
    if (scanDone()) return;
    later(() => {
      const s = scanState();
      if (!s || scanDone()) return;
      saveScan({ found: s.found + 1 });
      const newest = EVENTS[s.found].id;
      paintScan(screen, newest);
      runScan(screen);
    }, STEP_MS);
  }

  function enterScan(_, screen) {
    closeOverlays();
    if (!scanState()) saveScan({ mode: "ai", found: 0, edits: {} });
    paintScan(screen);
    // Coming back mid-scan: what was found is there at once, and the scan carries on from it.
    runScan(screen);
  }
  ENTER.a3 = enterScan;
  ENTER.b2 = enterScan;

  /* ---------- One event: caption, photos, leave it out ---------- */

  let draft = null; // { id, out: Set }
  function paintEventSheet(layer) {
    const e = byId(draft.id);
    const s = scanState();
    const dropped = !!editOf(e.id).dropped;
    const kept = e.n - draft.out.size;
    layer.querySelector("[data-event-title]").textContent = s.mode === "plain" ? e.plain : e.when;
    layer.querySelector("[data-event-sub]").textContent = dropped ? "Left out. Nothing from this event is sent." : `${kept} of ${plural(e.n, "photo")} · tap a photo to leave it out`;
    layer.querySelector("[data-event-grid]").innerHTML = e.photos.map((p, i) => `
      <button class="pick-tile" type="button" aria-pressed="${!draft.out.has(i)}" aria-label="Photo ${i + 1}" data-event-photo="${i}">
        <img src="${ownPhotoSrc(p)}" alt="" decoding="async"><span class="pick-tick"></span>
      </button>`).join("") + (e.n > e.photos.length ? `<span class="event-more">+${e.n - e.photos.length}</span>` : "");
    layer.querySelector("[data-event-drop]").textContent = dropped ? "Put this event back" : "Leave out this event";
    layer.querySelector("[data-event-drop]").classList.toggle("is-danger", !dropped);
  }

  function openEvent(id) {
    draft = { id, out: new Set(editOf(id).out || []) };
    const e = byId(id);
    openOverlay("event", (layer) => {
      const form = layer.querySelector("form");
      form.caption.value = captionOf(e);
      layer.querySelector("[data-event-hint]").textContent = scanState().mode === "plain"
        ? "No connection, so TeaTime hasn’t written one yet. Add your own if you like."
        : "Written by TeaTime. Change it if you like. It shows on the TV with the photos.";
      paintEventSheet(layer);
    });
  }

  function saveEventSheet() {
    const layer = device.querySelector('[data-overlay="event"]');
    const caption = layer.querySelector("form").caption.value.trim();
    saveEdit(draft.id, { caption, out: [...draft.out] });
    closeOverlays();
    paintScan(device.querySelector(`[data-screen="${photosFound()}"]`), null);
  }

  /* ---------- Sending: still one bulk moment, now with its events as Memories ---------- */

  bulkFromPhotos = function () {
    const s = scanState();
    const events = s && s.mode !== "empty" ? foundEvents().filter((e) => keptOf(e)).map((e) => ({ id: e.id, caption: captionOf(e) })) : null;
    const count = events ? keptTotal() : photoCount();
    addMyMoment({ kind: "bulk", photos: GRID_PHOTOS, count, meta: `${count} photos · May – Oct 2026`, caption: "", ...(events ? { events } : {}) });
    countUpload();
  };

  // The bulk moment's Memories rings on Home: the Timeline (already there) plus its first two events (three rings at most, as before).
  window.aiEventRings = (m) => m.events.slice(0, 2).map((x) => {
    const e = byId(x.id);
    return `<button class="story-btn" type="button" data-story="g5" data-story-event="${e.id}"><span class="story-ring"><img src="${ownPhotoSrc(e.photos[0])}" alt=""></span><span class="story-label">${escapeHtml(e.short)}</span></button>`;
  }).join("");

  // g5: an event Memory playing, with the caption TeaTime wrote (or theirs).
  ROUTES.push("g5", "people");
  SECTION_OF.g5 = "story";
  const playingEvent = () => {
    const id = loadSession().storyEvent || "daylesford";
    const bulk = currentFamily()?.moments.find((m) => m.kind === "bulk");
    return { e: byId(id), caption: (bulk?.events || []).find((x) => x.id === id)?.caption };
  };
  STORIES.g5 = {
    get title() { const { e, caption } = playingEvent(); return caption || e.plain; },
    get sub() { const { e } = playingEvent(); return `${e.when} · ${plural(keptOf(e) || e.n, "photo")}`; },
    get count() { const { e } = playingEvent(); return Math.min(keptOf(e) || e.n, 12); },
    photo: (i) => { const { e } = playingEvent(); return e.photos[i % e.photos.length]; },
    chip: () => playingEvent().e.plain.split(" · ")[0],
    caption: () => `${playingEvent().e.when} · from ${loadSession().first || "your"}’s upload`,
  };

  /* ---------- Who's in your photos? ---------- */

  const people = () => loadSession().people || {};
  const named = (ids) => ids.map((id) => (people().names || {})[id]).filter(Boolean);

  ENTER.people = (_, screen) => {
    closeOverlays();
    const names = people().names || {};
    screen.querySelector("[data-people-list]").innerHTML = FACES.map((f) => `
      <label class="person-row">
        <span class="person-face"><span><img src="${ownPhotoSrc(f.photo)}" alt="" style="object-position:${f.pos};transform-origin:${f.pos}"></span></span>
        <span class="person-text">
          <span class="person-seen">In ${f.n} photos</span>
          <input class="field-box is-glass" name="${f.id}" type="text" maxlength="30" autocomplete="off" autocapitalize="words" enterkeyhint="next" placeholder="Who’s this?" value="${escapeHtml(names[f.id] || "")}">
        </span>
      </label>`).join("");
    paintPeopleSave(screen);
  };
  const peopleForm = () => document.getElementById("people-form");
  function paintPeopleSave(screen) {
    screen.querySelector("[type=submit]").disabled = ![...peopleForm().querySelectorAll("input")].some((i) => i.value.trim());
  }

  function askLater() {
    if (!people().asked && !(loadSession().events || []).some((e) => e.go === "people")) {
      addEvent({ kind: "ai", who: "TeaTime", text: "<b>Who’s in your photos?</b> Name them so TeaTime can find more.", go: "people" });
    }
    saveSession({ people: { ...people(), asked: true } });
  }

  peopleForm().addEventListener("input", () => paintPeopleSave(device.querySelector('[data-screen="people"]')));
  peopleForm().addEventListener("submit", (ev) => {
    ev.preventDefault();
    const names = {};
    peopleForm().querySelectorAll("input").forEach((i) => { if (i.value.trim()) names[i.name] = i.value.trim().replace(/^./, (c) => c.toUpperCase()); });
    if (!Object.keys(names).length) return;
    const first = !people().saved;
    saveSession({ people: { asked: true, saved: true, names } });
    // Done from the notification: that row is finished.
    saveSession({ events: (loadSession().events || []).filter((e) => e.go !== "people") });
    // Person Memories arrive quietly: a notification row, no pop-up.
    addEvent({ kind: "ai", who: "TeaTime", text: `TeaTime made Memories of <b>${escapeHtml(and(Object.values(names)))}</b>.`, unread: false });
    if (first) saveSession({ suggest: { next: 0, after: Date.now() + 3000 } });
    toast(`Saved. TeaTime will look for more of ${and(Object.values(names))}.`);
    go("home");
  });

  /* ---------- Home: one quiet card (who's who, or a suggested upload) ---------- */

  function suggestion() {
    const sg = loadSession().suggest;
    if (!sg || sg.next >= SUGGESTIONS.length) return null;
    const x = SUGGESTIONS[sg.next];
    const who = and(named(x.faces));
    return { ...x, index: sg.next, after: sg.after || 0, who, title: who ? `${x.photos.length} new photos of ${who}` : `${x.photos.length} new family photos` };
  }
  const freeLine = () => {
    if (noLimit()) return "Ready to share";
    const left = freeUploadsLeft();
    return left ? `${plural(left, "free upload")} left` : "Arrives locked until you subscribe";
  };

  function showCard(screen, html) {
    const card = screen.querySelector("[data-ai-card]");
    card.innerHTML = html;
    card.hidden = false;
  }
  function hideCard(screen) {
    const card = screen.querySelector("[data-ai-card]");
    if (!card || card.hidden) return;
    card.hidden = true;
  }

  function planCard(route, screen) {
    screen.querySelector("[data-ai-card]").hidden = true;
    const s = loadSession();
    const f = currentFamily();
    const bulk = f?.moments.find((m) => m.kind === "bulk" && m.events && m.author === meName());
    if (route !== "home" || !bulk || s.uploading || s.joinPending || screen.classList.contains("is-community") || !screen.querySelector("[data-nudge]").hidden) return;
    if (!people().asked) {
      later(() => {
        if (loadSession().uploading) return;
        showCard(screen, `
          <span class="ai-faces" aria-hidden="true">${FACES.slice(0, 3).map((x) => `<img src="${ownPhotoSrc(x.photo)}" alt="" style="object-position:${x.pos}">`).join("")}</span>
          <span class="nudge-text"><span class="nudge-title">Who’s in your photos?</span><span class="nudge-sub">Name them so TeaTime can find more.</span></span>
          <button class="nudge-btn" type="button" data-go="people">Name them</button>
          <button class="ai-card-close" type="button" data-ai-dismiss="people" aria-label="Not now"></button>`);
      }, 2500);
      return;
    }
    const sg = suggestion();
    if (!sg) return;
    later(() => {
      showCard(screen, `
        <span class="ai-thumbs" aria-hidden="true">${sg.photos.slice(0, 2).map((p) => `<img src="${ownPhotoSrc(p)}" alt="">`).join("")}</span>
        <span class="nudge-text"><span class="nudge-title">${escapeHtml(sg.title)}</span><span class="nudge-sub">From the last 2 weeks · ${freeLine()}</span></span>
        <button class="nudge-btn" type="button" data-ai-suggest>See them</button>
        <button class="ai-card-close" type="button" data-ai-dismiss="suggest" aria-label="Not now"></button>`);
    }, Math.max(1500, sg.after - Date.now()));
  }

  // Every Home paint (opening it, the upload finishing, switching family) decides the card again.
  const baseRenderHome = renderHome;
  renderHome = (route, screen) => { baseRenderHome(route, screen); planCard(route, screen); };

  // Sharing a suggestion = the next upload; the one after arrives on a later visit to Home.
  const baseFinish = finishMoment;
  finishMoment = (moment) => {
    const sg = loadSession().suggest;
    if (sg && sg.active != null) saveSession({ suggest: { next: sg.active + 1, after: Date.now() + 8000 } });
    baseFinish(moment);
  };

  /* ---------- Clicks ---------- */

  document.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-scan-event], [data-left-out], [data-event-photo], [data-event-drop], [data-people-later], [data-ai-dismiss], [data-ai-suggest], [data-story-event]");
    if (!el) return;
    if (el.dataset.storyEvent) { saveSession({ storyEvent: el.dataset.storyEvent }); return; } // then the usual [data-story] handler plays it
    ev.stopPropagation();
    if (el.dataset.scanEvent) openEvent(el.dataset.scanEvent);
    else if (el.hasAttribute("data-left-out")) openOverlay("left-out");
    else if (el.dataset.eventPhoto) {
      const i = Number(el.dataset.eventPhoto);
      draft.out.has(i) ? draft.out.delete(i) : draft.out.add(i);
      paintEventSheet(device.querySelector('[data-overlay="event"]'));
    } else if (el.hasAttribute("data-event-drop")) {
      saveEdit(draft.id, { dropped: !editOf(draft.id).dropped, caption: device.querySelector("#event-form").caption.value.trim(), out: [...draft.out] });
      closeOverlays();
      paintScan(device.querySelector(`[data-screen="${photosFound()}"]`), null);
    } else if (el.hasAttribute("data-people-later")) {
      askLater();
      go("home");
    } else if (el.dataset.aiDismiss === "people") {
      askLater();
      hideCard(device.querySelector('[data-screen="home"]'));
      toast("Name them any time from Notifications");
    } else if (el.dataset.aiDismiss === "suggest") {
      const sg = loadSession().suggest;
      saveSession({ suggest: { next: sg.next + 1, after: Date.now() + 8000 } });
      hideCard(device.querySelector('[data-screen="home"]'));
    } else if (el.hasAttribute("data-ai-suggest")) {
      const sg = suggestion();
      const caption = sg.caption(sg.who);
      saveSession({ picked: sg.photos.slice(0, PICK_LIMIT), caption, aiCaption: caption, pickerFrom: "home", suggest: { ...loadSession().suggest, active: sg.index } });
      go("moment");
    }
  }, true);

  document.getElementById("event-form").addEventListener("submit", (ev) => { ev.preventDefault(); saveEventSheet(); });

  /* ---------- Review links ---------- */

  function atScan(scan) {
    freshState();
    ensureOwnFamily("The Johnsons", { tvs: [{ name: "May’s TV", place: "Lounge room", state: "on" }] });
    saveSession({ family: "The Johnsons", inOnboarding: true, scan });
    return "a3";
  }
  PRESETS["p-scan"] = () => atScan(null);
  PRESETS["p-scan-done"] = () => atScan({ mode: "ai", found: EVENTS.length, edits: {} });
  PRESETS["p-scan-offline"] = () => atScan({ mode: "plain", found: EVENTS.length, edits: {} });
  PRESETS["p-scan-empty"] = () => atScan({ mode: "empty", found: 0, edits: {} });
  PRESETS["p-ai-people"] = () => {
    atScan({ mode: "ai", found: EVENTS.length, edits: {} });
    bulkFromPhotos();
    saveSession({ inOnboarding: false });
    return "home";
  };
  PRESETS["p-ai-suggest"] = () => {
    PRESETS["p-ai-people"]();
    saveSession({ people: { asked: true, saved: true, names: { lily: "Lily", noah: "Noah" } }, suggest: { next: 0, after: 0 } });
    return "home";
  };
})();

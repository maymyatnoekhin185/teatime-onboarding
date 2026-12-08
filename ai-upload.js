// TeaTime — AI bulk upload (4 Dec, OpenProject #3156; from Peter's 16 and 25 Nov discussions).
// Layer 1, the first upload: after photo access (A2) the scan finds the family's best photos (people, events; never
// screenshots or documents) and groups them into events, each with a caption TeaTime wrote. They appear one by one
// as they're found, and every event can be changed or left out before it is sent. It's still ONE bulk moment (upload 1).
// Layer 2, later uploads: TeaTime asks who's in the photos, then suggests new photos of those people (uploads 2 and 3).
// The scan, the captions and the suggestions are simulated; see UX.md "AI bulk upload".
(() => {
  const STEP_MS = 850; // one event found every ~second

  // Newest first, as the scan finds them. The best 100 photos from the last 3 months (August – October in the demo; 8 Dec: 3 months, Peter).
  const EVENTS = [
    { id: "torquay", ai: "First swim of the season", plain: "Torquay, VIC · October", when: "18 October", short: "Torquay", n: 14, photos: ["beach", "dog", "trophy", "birthday", "dinner", "drawing"] },
    { id: "footy", ai: "Grand final day 🏉", plain: "27 September 2026", when: "27 September", short: "Footy", n: 10, photos: ["trophy", "dinner", "beach", "dog", "roses", "birthday"] },
    { id: "daylesford", ai: "A weekend in Daylesford", plain: "Daylesford, VIC · September", when: "13 – 14 September", short: "Daylesford", n: 14, photos: ["hero", "roses", "dog", "dinner", "beach", "trophy"] },
    { id: "biscuit", ai: "Walks with Biscuit", plain: "Brighton, VIC · August – October", when: "August – October", short: "Biscuit", n: 10, photos: ["dog", "beach", "hero", "roses", "trophy", "drawing"] },
    { id: "noah", ai: "Welcome home, Noah", plain: "August 2026", when: "23 – 30 August", short: "Noah", n: 18, photos: ["newborn", "roses", "birthday", "dinner", "drawing", "dog"] },
    { id: "lily", ai: "Lily turns 7 🎂", plain: "Brighton, VIC · 14 August", when: "14 August", short: "Lily’s 7th", n: 14, photos: ["birthday", "dinner", "drawing", "roses", "trophy", "newborn"] },
    { id: "dinners", ai: "Sunday dinners at Mum’s", plain: "Hampton, VIC · August – October", when: "August – October", short: "Dinners", n: 12, photos: ["dinner", "roses", "birthday", "newborn", "dog", "drawing"] },
    { id: "art", ai: "Lily’s fridge gallery", plain: "August – October 2026", when: "August – October", short: "Fridge art", n: 8, photos: ["drawing", "birthday", "trophy", "newborn", "dinner", "roses"] },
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

  // Every photo in an event (the demo has 9 pictures: repeats are mirrored or cropped so the grid doesn't look copied).
  const ALL_PHOTOS = ["hero", "beach", "birthday", "dinner", "dog", "drawing", "newborn", "roses", "trophy"];
  const photoAt = (e, i) => { const own = [...e.photos, ...ALL_PHOTOS.filter((p) => !e.photos.includes(p))]; return { p: own[i % own.length], turn: Math.floor(i / own.length) % 3 }; };
  const photoImg = (e, i) => { const { p, turn } = photoAt(e, i); return `<img src="${ownPhotoSrc(p)}" alt="" decoding="async"${turn ? ` class="is-turn${turn}"` : ""}>`; };

  /* ---------- A3 / B2: the scan, then the events it found (8 Dec: each event is a little stack of prints) ---------- */

  // One event: a stack of three of its photos (the cover on top), its caption under it, and a tick
  // (keep it or leave it out, like picking photos). Leaving it out closes the stack and greys it.
  function eventTile(e, isNew) {
    const kept = keptOf(e);
    const cap = captionOf(e) || e.plain;
    return `
      <div class="scan-tile${kept ? "" : " is-out"}${isNew ? " is-new" : ""}">
        <button class="scan-open" type="button" data-scan-event="${e.id}" aria-label="${escapeHtml(cap)}, ${kept ? plural(kept, "photo") : "stays on your phone"}. Change it">
          <span class="scan-stack" aria-hidden="true">${[2, 1, 0].map((i) => `<span class="scan-print is-${i}">${photoImg(e, i)}</span>`).join("")}</span>
          <span class="scan-tile-text">
            <span class="scan-tile-title">${escapeHtml(cap)}</span>
            <span class="scan-tile-meta">${kept ? plural(kept, "photo") : "Stays on your phone"}</span>
          </span>
        </button>
        <button class="scan-keep" type="button" role="checkbox" aria-checked="${!!kept}" aria-label="Send ${escapeHtml(cap)}" data-scan-keep="${e.id}"><span class="pick-tick"></span></button>
      </div>`;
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
      sub.textContent = "A quiet few months! Pick some yourself, or add them later.";
      list.innerHTML = "";
      return;
    }
    const found = foundEvents();
    const done = scanDone();
    const count = found.reduce((n, e) => n + e.n, 0);
    title.innerHTML = done ? "Your best<br>moments" : "Finding your<br>best moments";
    sub.textContent = !done ? "Photos with people, from the last 3 months."
      : s.mode === "plain" ? "No connection, so no captions yet."
      : b ? "Saved until a TV is connected." : "From the last 3 months. Tap one to change it.";
    list.innerHTML = `
      ${!done ? `
        <div class="scan-progress" role="status">
          <span class="scan-bar"><span style="width:${Math.max(6, (found.length / EVENTS.length) * 100)}%"></span></span>
          <span class="scan-count">${found.length ? `Found ${count} photos` : "Looking through your photos…"}<span>You can leave. TeaTime keeps looking.</span></span>
        </div>` : ""}
      <div class="scan-grid">${found.map((e) => eventTile(e, e.id === newest)).join("")}${!done ? `<span class="scan-tile is-finding" aria-hidden="true"><span class="scan-stack"><span class="scan-print is-1"></span><span class="scan-print is-0"></span></span></span>` : ""}</div>
      ${done ? `<button class="scan-private" type="button" data-left-out>
        <span class="scan-private-icon" aria-hidden="true"></span><span>We skipped screenshots and documents</span>
        <img src="assets/icon-chevron-right.svg" alt="" width="16" height="16"></button>` : ""}`;

    const verb = b ? "Keep" : "Send";
    const kept = keptTotal();
    primary.disabled = !done || !kept;
    primary.textContent = !done ? "Finding Moments…" : !kept ? "Tick a Moment to Send" : `${verb} ${kept} Photos`;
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
  const scanScreen = () => device.querySelector(`[data-screen="${photosFound()}"]`);

  // The tick on a tile: leave the whole event out, or put it back as it was.
  function toggleEvent(id) {
    const e = byId(id);
    const ed = editOf(id);
    if (keptOf(e)) saveEdit(id, { dropped: true });
    else saveEdit(id, { dropped: false, out: (ed.out || []).length >= e.n ? [] : ed.out || [] });
    paintScan(scanScreen(), null);
    scanScreen().querySelector(`[data-scan-keep="${id}"]`)?.focus();
  }

  /* ---------- One event: its caption, and every photo in it ---------- */

  let draft = null; // { id, out: Set, dropped }
  const draftKept = () => (draft.dropped ? 0 : byId(draft.id).n - draft.out.size);

  function paintEventPhotos(layer) {
    const e = byId(draft.id);
    const kept = draftKept();
    layer.querySelector("[data-event-sub]").textContent = `${scanState().mode === "plain" ? e.plain : e.when} · ${kept === e.n ? plural(e.n, "photo") : kept ? `${kept} of ${e.n} photos` : "stays on your phone"}`;
    layer.querySelectorAll("[data-event-photo]").forEach((t) => t.setAttribute("aria-pressed", String(!draft.dropped && !draft.out.has(Number(t.dataset.eventPhoto)))));
    layer.querySelector("[data-event-all]").textContent = kept ? "Untick All" : "Tick All";
  }

  function paintCaption(layer) {
    if (!draft) return; // closed before the next frame
    const box = layer.querySelector(".event-caption");
    box.style.height = "auto";
    box.style.height = `${box.scrollHeight}px`;
    const s = scanState();
    const e = byId(draft.id);
    layer.querySelector("[data-event-ai]").hidden = s.mode === "plain" || box.value.trim() !== e.ai;
    layer.querySelector("[data-event-count]").textContent = `${box.value.length}/250`;
  }

  function openEvent(id) {
    const ed = editOf(id);
    draft = { id, out: new Set(ed.out || []), dropped: !!ed.dropped };
    const e = byId(id);
    openOverlay("event", (layer) => {
      layer.querySelector("form").caption.value = captionOf(e);
      layer.querySelector("[data-event-grid]").innerHTML = Array.from({ length: e.n }, (_, i) => `
        <button class="pick-tile" type="button" aria-label="Photo ${i + 1} of ${e.n}" data-event-photo="${i}">${photoImg(e, i)}<span class="pick-tick"></span></button>`).join("");
      layer.querySelector(".event-scroll").scrollTop = 0;
      paintEventPhotos(layer);
      paintCaption(layer);
      requestAnimationFrame(() => paintCaption(layer)); // the height, once the sheet is showing
    });
  }

  // Done, a tap on the dim, Escape: whatever they changed is kept (nothing typed is ever lost).
  function saveEventSheet() {
    if (!draft) return;
    const layer = device.querySelector('[data-overlay="event"]');
    const caption = layer.querySelector("form").caption.value.trim();
    saveEdit(draft.id, { caption, out: [...draft.out], dropped: draft.dropped });
    const id = draft.id;
    draft = null;
    closeOverlays();
    paintScan(scanScreen(), null);
    scanScreen().querySelector(`[data-scan-event="${id}"]`)?.focus();
  }

  function toggleEventPhoto(i) {
    const e = byId(draft.id);
    if (draft.dropped) { draft.dropped = false; draft.out = new Set(Array.from({ length: e.n }, (_, k) => k).filter((k) => k !== i)); }
    else if (draft.out.has(i)) draft.out.delete(i);
    else { draft.out.add(i); if (draft.out.size >= e.n) { draft.dropped = true; draft.out = new Set(); } }
  }

  /* ---------- Sending: still one bulk moment, now with its events as Memories ---------- */

  bulkFromPhotos = function () {
    const s = scanState();
    const events = s && s.mode !== "empty" ? foundEvents().filter((e) => keptOf(e)).map((e) => ({ id: e.id, caption: captionOf(e) })) : null;
    const count = events ? keptTotal() : photoCount();
    addMyMoment({ kind: "bulk", photos: GRID_PHOTOS, count, meta: `${count} photos · Aug – Oct 2026`, caption: "", ...(events ? { events } : {}) });
    countUpload();
    saveSession({ ringsIntro: true }); // its Memories rings arrive once the photos are in (home.js)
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

  // 8 Dec (May chose B): one face at a time. A big face, "Who's this?", quick names to tap, then Next.
  // The button says Skip until a name is typed. Names so far are kept in the session (step and names),
  // so leaving mid-way and coming back carries on where they were.
  const QUICK_NAMES = ["Mum", "Dad", "Nan", "Pop", "Me"];
  const peopleForm = () => document.getElementById("people-form");
  const peopleScreen = () => device.querySelector('[data-screen="people"]');
  const tidyName = (v) => v.trim().replace(/^./, (c) => c.toUpperCase());
  const peopleDraft = () => loadSession().peopleDraft || { step: 0, names: { ...(people().names || {}) } };
  const saveDraft = (d) => saveSession({ peopleDraft: d });

  function paintPeople(screen, focus) {
    const d = peopleDraft();
    const f = FACES[d.step];
    const last = d.step === FACES.length - 1;
    screen.querySelector("[data-people-back]").style.visibility = d.step ? "visible" : "hidden";
    const bar = screen.querySelector("[data-people-progress]");
    bar.innerHTML = FACES.map((x, i) => `<span class="${i < d.step ? "is-done" : i === d.step ? "is-now" : ""}"></span>`).join("");
    bar.setAttribute("aria-valuemax", FACES.length);
    bar.setAttribute("aria-valuenow", d.step + 1);
    bar.setAttribute("aria-label", `Face ${d.step + 1} of ${FACES.length}`);
    screen.querySelector("[data-people-face]").innerHTML = `<span><img src="${ownPhotoSrc(f.photo)}" alt="" style="object-position:${f.pos};transform-origin:${f.pos}"></span>`;
    screen.querySelector("[data-people-seen]").textContent = `In ${f.n} of your photos · ${d.step + 1} of ${FACES.length}`;
    const input = peopleForm().elements.name;
    input.value = d.names[f.id] || "";
    input.enterKeyHint = last ? "done" : "next";
    paintPeopleChips(screen);
    if (focus) screen.querySelector("#people-title").focus();
  }

  // Quick names: one tap fills the field. A name already given to another face isn't offered again.
  function paintPeopleChips(screen) {
    const d = peopleDraft();
    const f = FACES[d.step];
    const typed = peopleForm().elements.name.value.trim();
    const used = Object.entries(d.names).filter(([id]) => id !== f.id).map(([, n]) => n);
    screen.querySelector("[data-people-chips]").innerHTML = QUICK_NAMES.filter((n) => !used.includes(n))
      .map((n) => `<button class="people-chip" type="button" aria-pressed="${typed === n}" data-people-chip="${n}">${n}</button>`).join("");
    const last = d.step === FACES.length - 1;
    screen.querySelector("[data-people-next]").textContent = last ? "Done" : "Next"; // 8 Dec: no Skip (Bac: positive words)
  }

  // Keep what's in the field for this face, then move to another one.
  function peopleStep(by) {
    const d = peopleDraft();
    const f = FACES[d.step];
    const v = tidyName(peopleForm().elements.name.value);
    const names = { ...d.names };
    if (v) names[f.id] = v; else delete names[f.id];
    saveDraft({ step: Math.max(0, Math.min(FACES.length - 1, d.step + by)), names });
    return names;
  }

  ENTER.people = (_, screen) => {
    closeOverlays();
    paintPeople(screen);
  };

  function askLater() {
    if (!people().asked && !(loadSession().events || []).some((e) => e.go === "people")) {
      addEvent({ kind: "ai", who: "TeaTime", text: "<b>Who’s in your photos?</b> Name them so TeaTime can find more.", go: "people" });
    }
    saveSession({ people: { ...people(), asked: true } });
  }

  peopleForm().addEventListener("input", () => paintPeopleChips(peopleScreen()));
  peopleForm().addEventListener("click", (ev) => {
    const chip = ev.target.closest("[data-people-chip]");
    if (chip) {
      peopleForm().elements.name.value = chip.dataset.peopleChip;
      paintPeopleChips(peopleScreen());
      peopleScreen().querySelector("[data-people-next]").focus();
    } else if (ev.target.closest("[data-people-back]")) {
      peopleStep(-1);
      paintPeople(peopleScreen(), true);
    }
  });
  peopleForm().addEventListener("submit", (ev) => {
    ev.preventDefault();
    const atLast = peopleDraft().step === FACES.length - 1;
    const names = peopleStep(atLast ? 0 : 1);
    if (!atLast) { paintPeople(peopleScreen(), true); return; }
    saveSession({ peopleDraft: null });
    // Skipped every face: the same as Not now (it waits in Notifications).
    if (!Object.keys(names).length) { askLater(); go("home"); return; }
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
    // 8 Dec: one slim chip on the counter's row, never over the photo. It waits until the Memories rings
    // have all arrived, so only one new thing moves at a time.
    const rings = screen.querySelectorAll(".stories.is-waiting .story-btn").length;
    const settle = rings ? RINGS_AFTER_MS + rings * RING_STAGGER_MS + 1200 : 1500;
    if (!people().asked) {
      later(() => {
        if (loadSession().uploading) return;
        showCard(screen, chip({
          pic: `<span class="ai-faces" aria-hidden="true">${FACES.slice(0, 3).map((x) => `<img src="${ownPhotoSrc(x.photo)}" alt="" style="object-position:${x.pos}">`).join("")}</span>`,
          text: "Who’s in Your Photos?", label: "Who’s in your photos? Name them", attrs: 'data-go="people"', dismiss: "people",
        }));
      }, settle);
      return;
    }
    const sg = suggestion();
    if (!sg) return;
    later(() => {
      showCard(screen, chip({
        pic: `<span class="ai-thumbs" aria-hidden="true">${sg.photos.slice(0, 2).map((p) => `<img src="${ownPhotoSrc(p)}" alt="">`).join("")}</span>`,
        text: `Share ${sg.photos.length} New Photos`, label: `${sg.title}. ${freeLine()}. See them`, attrs: "data-ai-suggest", dismiss: "suggest",
      }));
    }, Math.max(settle, sg.after - Date.now()));
  }
  const chip = ({ pic, text, label, attrs, dismiss }) => `
    <button class="ai-chip-main" type="button" ${attrs} aria-label="${escapeHtml(label)}">${pic}<span class="ai-chip-text">${escapeHtml(text)}</span></button>
    <button class="ai-chip-close" type="button" data-ai-dismiss="${dismiss}" aria-label="Later"></button>`;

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
    const el = ev.target.closest("[data-scan-event], [data-scan-keep], [data-left-out], [data-event-photo], [data-event-all], [data-people-later], [data-ai-dismiss], [data-ai-suggest], [data-story-event]");
    if (!el) return;
    if (el.dataset.storyEvent) { saveSession({ storyEvent: el.dataset.storyEvent }); return; } // then the usual [data-story] handler plays it
    ev.stopPropagation();
    if (el.dataset.scanEvent) openEvent(el.dataset.scanEvent);
    else if (el.dataset.scanKeep) toggleEvent(el.dataset.scanKeep);
    else if (el.hasAttribute("data-left-out")) openOverlay("left-out");
    else if (el.dataset.eventPhoto) {
      toggleEventPhoto(Number(el.dataset.eventPhoto));
      paintEventPhotos(device.querySelector('[data-overlay="event"]'));
    } else if (el.hasAttribute("data-event-all")) {
      draft.dropped = !!draftKept();
      draft.out = new Set();
      paintEventPhotos(device.querySelector('[data-overlay="event"]'));
    } else if (el.hasAttribute("data-people-later")) {
      peopleStep(0); // what they typed is kept: coming back from Notifications carries on here
      askLater();
      go("home");
    } else if (el.dataset.aiDismiss === "people") {
      askLater();
      hideCard(device.querySelector('[data-screen="home"]'));
      toast("No rush. Name them any time from Notifications.");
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
  document.getElementById("event-form").caption.addEventListener("input", () => paintCaption(device.querySelector('[data-overlay="event"]')));
  // Closing the sheet any other way (the dim, Escape) keeps the changes too.
  document.addEventListener("click", (ev) => {
    if (draft && ev.target.closest('[data-overlay="event"] [data-overlay-close]')) { ev.stopPropagation(); saveEventSheet(); }
  }, true);
  // Leaving the screen with the sheet open (Back, a menu link) keeps them as well.
  window.addEventListener("hashchange", () => { if (draft) saveEventSheet(); });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && draft && !device.querySelector('[data-overlay="event"]').hidden) { ev.stopPropagation(); saveEventSheet(); }
  }, true);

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
    startBulkUpload(); // as after Send: the photos go in, the rings arrive, then the chip
    saveSession({ inOnboarding: false });
    return "home";
  };
  PRESETS["p-ai-suggest"] = () => {
    PRESETS["p-ai-people"]();
    saveSession({ people: { asked: true, saved: true, names: { lily: "Lily", noah: "Noah" } }, suggest: { next: 0, after: 0 } });
    return "home";
  };
})();

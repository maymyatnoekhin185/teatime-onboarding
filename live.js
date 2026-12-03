// TeaTime — Live on the phone (1 Dec; ships after the 14 Dec launch).
// The TV is live only when the person in front of it CHOSE to watch. The people whose photos are on screen get one
// notification ("Lisa is watching Christmas at Mum’s. Say hi"), open the Live screen, see what's on her TV, and say hi.
// Lisa can't type back; she reacts with the remote, and the sender sees it here. The TV side lives in the TV repo.
// Demo: May's phone (May Johnson, Lisa's daughter). The other phones (Ed) and the TV (Lisa's reactions, the watch ending) are simulated.
(() => {
  const SWAP_MS = 4000; // the TV card follows her TV: one photo every few seconds
  const MAX = 120; // characters per message, so it reads well on the TV (to confirm with the TV design)
  const REACTIONS = ["❤️", "😂", "👏", "😮"];
  const TV_COUNT = 12;
  const tvPhoto = (i) => XMAS_PHOTOS[i % XMAS_PHOTOS.length];

  const liveState = () => loadSession().live || null;
  const saveLive = (patch) => saveSession({ live: { ...liveState(), ...patch } });
  const isLive = (l = liveState()) => !!l && !l.ended;
  const clock = (t) => new Date(t).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" }).replace(/\s?([ap])\.?m\.?/i, " $1m").toLowerCase();
  const ago = (t) => { const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? "now" : m < 60 ? `${m} min` : `${Math.floor(m / 60)} hr`; };
  const screenEl = () => device.querySelector('[data-screen="live"]');
  const onLive = () => location.hash.slice(1) === "live";

  /* ---------- State: a watch starting, messages, reactions, the watch ending ---------- */

  // Lisa chose to watch "Christmas at Mum’s" on her TV. May's photos are on screen, so May is told.
  function startWatch({ minutesAgo = 1, msgs = [] } = {}) {
    const started = Date.now() - minutesAgo * 60000;
    const id = `w${Date.now()}`;
    saveSession({ live: { id, viewer: "Lisa", call: "Mum", tv: "Lisa’s TV", show: "Christmas at Mum’s", started, ended: null, msgs, edSaid: msgs.some((m) => m.by === "Ed"), draft: "" } });
    addEvent({ kind: "person", who: "Lisa", text: "<b>Lisa</b> is watching Christmas at Mum’s. Say hi", go: "live", tag: "Live", liveId: id, at: started });
  }

  function endWatch() {
    const l = liveState();
    if (!isLive(l)) return;
    const ended = Date.now();
    saveLive({ ended });
    const mins = Math.max(1, Math.round((ended - l.started) / 60000));
    saveSession({ events: (loadSession().events || []).map((e) => (e.liveId === l.id ? { ...e, text: `<b>Lisa</b> watched Christmas at Mum’s · ${mins} min`, tag: null } : e)) });
  }

  function addMsg(m) {
    const l = liveState();
    saveLive({ msgs: [...l.msgs, { id: `m${Date.now()}${Math.random().toString(16).slice(2, 5)}`, at: Date.now(), ...m }] });
  }

  // Lisa presses Up on the remote and reacts to what you sent (a few seconds later, while she's still watching).
  function scheduleReaction(msgId) {
    setTimeout(() => {
      const l = liveState();
      const msg = l?.msgs.find((m) => m.id === msgId);
      if (!isLive(l) || !msg || msg.react) return;
      const mine = l.msgs.filter((m) => m.by === "me");
      const emoji = REACTIONS[(mine.indexOf(msg) + REACTIONS.length) % REACTIONS.length];
      saveLive({ msgs: l.msgs.map((m) => (m.id === msgId ? { ...m, react: emoji } : m)) });
      addMsg({ kind: "note", text: `Lisa reacted ${emoji} to your message` });
      if (onLive()) return paint(screenEl(), { scroll: true });
      // Away from the Live screen: it comes as a notification instead.
      const text = `Lisa reacted ${emoji} to your message: ‘${msg.text}’`;
      addEvent({ kind: "person", who: "Lisa", text: `<b>Lisa</b> reacted ${emoji} to your message: ‘${escapeHtml(msg.text)}’`, go: "live" });
      showPush(text);
    }, 4000);
  }

  // A banner now if Home is open (it holds the banner), otherwise the next time Home opens.
  function showPush(text) {
    const push = device.querySelector('[data-screen="home"]:not([hidden]) [data-push]');
    if (!push) return queuePush(text, "live");
    push.querySelector("[data-push-body]").textContent = text;
    push.dataset.pushGo = "live";
    push.classList.add("is-shown");
    paintNav(push.closest("[data-screen]"), "home");
  }

  function send(text) {
    const l = liveState();
    text = text.trim().slice(0, MAX);
    if (!text || !isLive(l)) return;
    addMsg({ by: "me", text });
    saveLive({ draft: "" });
    const sent = liveState().msgs.at(-1);
    scheduleReaction(sent.id);
    const screen = screenEl();
    screen.querySelector("[data-live-form]").msg.value = "";
    paint(screen, { scroll: true });
  }

  /* ---------- The Live screen ---------- */

  function msgMarkup(m, prev, l) {
    if (m.kind === "note") return `<p class="live-note">${escapeHtml(m.text)}</p>`;
    if (m.by === "me") {
      return `<div class="live-msg is-mine">
        <div class="live-bubble">${escapeHtml(m.text)}${m.react ? `<span class="live-react">${m.react}</span>` : ""}</div>
        <span class="live-meta">On ${escapeHtml(l.tv)} · <span data-at="${m.at}">${ago(m.at)}</span></span>
      </div>`;
    }
    const more = prev && prev.by === m.by && prev.kind !== "note"; // a second message from the same person is just another bubble
    return `<div class="live-msg${more ? " is-more" : ""}">
      ${more ? `<span class="live-face"></span>` : memberDisc({ first: m.by }, "live-face")}
      <div class="live-body">${more ? "" : `<p class="live-name"><b>${escapeHtml(m.by)}</b><span data-at="${m.at}">${ago(m.at)}</span></p>`}
        <div class="live-bubble">${escapeHtml(m.text)}</div></div>
    </div>`;
  }

  function paintTv(screen) {
    const l = liveState();
    const i = Math.floor(((l.ended || Date.now()) - l.started) / SWAP_MS) % TV_COUNT;
    const img = screen.querySelector("[data-live-photo]");
    const src = photoSrc(tvPhoto(i));
    if (!img.src.endsWith(src)) {
      img.classList.remove("is-in");
      img.src = src;
      requestAnimationFrame(() => requestAnimationFrame(() => img.classList.add("is-in")));
    }
    screen.querySelector("[data-live-step]").textContent = `${XMAS_CAPTIONS[tvPhoto(i)]} · ${i + 1} of ${TV_COUNT}`;
  }

  function paint(screen, { scroll = false } = {}) {
    const l = liveState();
    const live = isLive(l);
    screen.classList.toggle("is-ended", !live);
    screen.querySelector("[data-live-title]").textContent = l.tv;
    const badge = screen.querySelector("[data-live-badge]");
    badge.textContent = live ? "Live" : "Ended";
    badge.classList.toggle("is-ended", !live);
    screen.querySelector("[data-live-show]").textContent = l.show;
    screen.querySelector("[data-live-tv-label]").textContent = live ? `On ${l.tv} now` : `Was on ${l.tv}`;
    const ended = screen.querySelector("[data-live-ended]");
    ended.hidden = live;
    ended.textContent = live ? "" : `Lisa stopped watching · ${clock(l.ended)}`;
    paintTv(screen);

    // The chat: a first line that says what this is, then the messages, newest at the bottom.
    const list = screen.querySelector("[data-live-list]");
    const intro = `<p class="live-note is-intro">${escapeHtml(l.viewer)} started watching at ${clock(l.started)}. What you send shows on her TV, beside the photos.</p>`;
    list.innerHTML = intro + l.msgs.map((m, k) => msgMarkup(m, l.msgs[k - 1], l)).join("")
      + (live ? "" : `<p class="live-note">${escapeHtml(l.viewer)} stopped watching at ${clock(l.ended)}</p>`);
    if (scroll) requestAnimationFrame(() => list.scrollTo({ top: list.scrollHeight, behavior: "smooth" }));

    // Saying hi: quick replies and the field while she's watching. Once it ends, what was typed stays, but can't go.
    screen.querySelector("[data-live-quick]").hidden = !live;
    screen.querySelector("[data-live-quick]").innerHTML = [`Hi ${l.call}! 👋`, "Love this one ❤️", `Miss you, ${l.call}`, "Such a good day"]
      .map((t) => `<button type="button" class="live-chip" data-live-reply="${escapeHtml(t)}">${escapeHtml(t)}</button>`).join("");
    const form = screen.querySelector("[data-live-form]");
    if (document.activeElement !== form.msg) form.msg.value = l.draft || "";
    form.msg.placeholder = `Say hi to ${l.viewer}`;
    form.hidden = !live && !form.msg.value;
    screen.querySelector("[data-live-hint]").textContent = live ? `${l.viewer} can’t type back, but she can react` : "Your chat stays here";
    const warn = screen.querySelector("[data-live-warn]");
    warn.hidden = live || !form.msg.value;
    warn.textContent = `${l.viewer} stopped watching before you sent this`;
    screen.querySelector("[data-live-over]").hidden = live;
    paintField(screen);
  }

  function paintField(screen) {
    const form = screen.querySelector("[data-live-form]");
    const len = form.msg.value.length;
    const count = screen.querySelector("[data-live-count]");
    count.hidden = len < 100;
    count.textContent = `${len}/${MAX}`;
    form.querySelector("[type=submit]").disabled = !form.msg.value.trim() || !isLive();
  }

  let from = "home";
  let lastRoute = location.hash.slice(1);
  window.addEventListener("hashchange", () => { lastRoute = location.hash.slice(1); });

  ROUTES.push("live");
  ENTER.live = (_, screen) => {
    if (!liveState()) { if (!families().length) seedFamily(); startWatch({ minutesAgo: 1 }); }
    // Back returns to where it was opened from (Home, Notifications…).
    if (lastRoute && lastRoute !== "live" && ROUTES.includes(lastRoute)) from = lastRoute;
    paint(screen, { scroll: true });
    timers.push(setInterval(() => { if (isLive()) paintTv(screen); }, 1000));
    timers.push(setInterval(() => screen.querySelectorAll("[data-at]").forEach((t) => { t.textContent = ago(Number(t.dataset.at)); }), 20000)); // "now" → "1 min"
    // Ed's photos are on screen too, so he was told as well, and says hi a little later.
    if (isLive() && !liveState().edSaid) {
      later(() => {
        if (!isLive()) return;
        saveLive({ edSaid: true });
        addMsg({ by: "Ed", text: "Hi Mum! Glad you’re watching 😊" });
        paint(screen, { scroll: true });
      }, 6000);
    }
  };

  // Clicks and typing on the Live screen.
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-live-back], [data-live-reply]");
    if (!el) return;
    if (el.hasAttribute("data-live-back")) go(from);
    else send(el.dataset.liveReply);
  });
  document.addEventListener("input", (e) => {
    if (!e.target.closest("[data-live-form]")) return;
    if (liveState()) saveLive({ draft: e.target.value }); // never lose what they typed (refresh, leaving and coming back)
    paintField(screenEl());
  });
  document.addEventListener("submit", (e) => {
    if (!e.target.matches("[data-live-form]")) return;
    e.preventDefault();
    send(e.target.msg.value);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && onLive() && !e.target.closest("input")) go(from);
  });

  /* ---------- Home: the strip while she's watching ---------- */

  const beforeHome = ENTER.home;
  ENTER.home = (route, screen) => {
    beforeHome?.(route, screen);
    const l = liveState();
    const strip = screen.querySelector("[data-live-strip]");
    const show = isLive(l) && currentFamily()?.id === "johnsons";
    strip.hidden = !show;
    if (show) {
      strip.querySelector("[data-live-strip-text]").textContent = `${l.viewer} is watching now · Say hi`;
      screen.querySelector("[data-home-pill]").hidden = true; // the strip takes the status pill's place while it lasts
    }
  };

  /* ---------- Review links ---------- */

  // May in The Johnsons (admin, in Sarah's place), Lisa’s TV on.
  function seedFamily() {
    freshState();
    const fam = johnsonsFamily("admin");
    fam.members = [{ ...me(), rel: "Daughter", admin: true, isMe: true, moments: 14 }, ...fam.members.filter((m) => m.first !== "Sarah")];
    saveFamilies([fam], "johnsons");
    seedFamilyEvents();
  }
  PRESETS["p-live"] = () => {
    seedFamily();
    startWatch({ minutesAgo: 0 });
    queuePush("Lisa is watching Christmas at Mum’s. Say hi", "live");
    return "home";
  };
  PRESETS["p-live-chat"] = () => {
    seedFamily();
    const t = (min) => Date.now() - min * 60000;
    startWatch({ minutesAgo: 6, msgs: [
      { id: "m1", by: "Ed", text: "Hi Mum! Glad you’re watching 😊", at: t(4) },
      { id: "m2", by: "me", text: "Love this one ❤️", at: t(3), react: "❤️" },
      { id: "m3", kind: "note", text: "Lisa reacted ❤️ to your message", at: t(3) },
      { id: "m4", by: "Ed", text: "Best day of the year, that one.", at: t(2) },
    ] });
    saveEvents((ev) => ev.map((e) => (e.liveId ? { ...e, unread: false } : e)));
    return "live";
  };
  ENTRY["live-end"] = () => {
    if (!isLive()) PRESETS["p-live-chat"]();
    endWatch();
    return "live";
  };
  const saveEvents = (fn) => saveSession({ events: fn(loadSession().events || []) });
})();

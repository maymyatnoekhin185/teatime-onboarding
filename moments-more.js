// TeaTime — what happens behind every button on a moment, and the rest of New moment (v2 Figma page, 10 Dec).
// ACTION RAIL 14622:54635: More sheets (mine / someone else's / locked), Save (the first-time photo permission, one
// photo straight away), Edit moment, Share to another family, Copy link, Hide (with Undo), Report, Comments.
// NEW MOMENT 14622:54206: choose one or more families, Last free upload, Save for later → Saved · waiting to send,
// the camera (photo, video, review) and the album list on the picker. Everything stays on this phone (demo).
(() => {
  const icon = (name, cls = "") => `<span class="mask-icon ${cls}" style="--icon:url(assets/icon-${name}.svg)" aria-hidden="true"></span>`;
  const chevron = `<img src="assets/icon-chevron-right.svg" alt="" width="18" height="18">`;
  const glow = `<div class="glow top"><img src="assets/glow-top.svg" alt=""></div><div class="glow bottom"><img src="assets/glow-bottom.svg" alt=""></div>`;
  const firstOf = (full) => (full || "").split(" ")[0];
  const REASONS = ["I just don’t like it", "Abusive or hurtful", "Spam", "Nudity or sexual content", "Hate speech or symbols", "Violence or dangerous groups", "False information", "Scam or fraud", "Suicide or self-harm"];
  const ALBUMS = [["Recents", 412], ["Favourites", 36], ["Videos", 21], ["Screenshots", 58], ["People & pets", "9 people"], null, ["Mum’s 80th", 112], ["Family", 43], ["Holidays 2025", 230], ["Lecky", 64]];

  /* ---------- Markup ---------- */

  device.querySelector(".toast").insertAdjacentHTML("beforebegin", `
    <section class="screen more-screen" data-screen="edit-moment" hidden aria-labelledby="edit-moment-title">
      ${glow}
      <form class="content" id="edit-moment-form" novalidate>
        <div class="top-bar">
          <button class="top-bar-back" type="button" data-go="home" aria-label="Back"><img src="assets/icon-chevron-left.svg" alt="" width="24" height="24"></button>
          <h1 id="edit-moment-title" class="top-bar-title" tabindex="-1">Edit moment</h1><span class="top-bar-end"></span>
        </div>
        <div class="body moment-main">
          <div class="moment-preview edit-preview"><img alt="" data-edit-preview><span class="page-counter" data-edit-counter></span></div>
          <div class="edit-thumbs" data-edit-thumbs></div>
          <textarea class="edit-caption" name="caption" rows="2" maxlength="250" placeholder="Write a caption…"></textarea>
          <div class="edit-family"><span class="share-to-avatar is-brand" data-edit-initial></span><span class="share-to-text"><small>Sharing to</small><span data-edit-family></span><small>Families can’t be changed after sharing</small></span></div>
        </div>
        <div class="actions"><button class="btn btn-primary" type="submit" disabled>Save Changes</button></div>
      </form>
    </section>

    <section class="screen more-screen" data-screen="saved-locked" hidden aria-labelledby="saved-locked-title">
      ${glow}
      <div class="content">
        <div class="body done-block is-tall">
          <span class="done-tick is-lock"><span class="lock-icon" aria-hidden="true"></span></span>
          <h1 id="saved-locked-title" class="title1 center" tabindex="-1">Saved · waiting to send</h1>
          <p class="body-small center" data-saved-locked-sub></p>
        </div>
        <div class="actions">
          <button class="btn btn-primary" type="button" data-unlock>Send Now</button>
          <button class="btn btn-tertiary" type="button" data-go="home">Keep It Locked for Now</button>
        </div>
      </div>
    </section>

    <section class="screen camera-screen" data-screen="camera" hidden aria-labelledby="camera-title">
      <h1 id="camera-title" class="sr-only" tabindex="-1">Camera</h1>
      <img class="camera-view" src="assets/hero-photo.png" alt="" data-camera-view>
      <div class="camera-top">
        <button class="camera-round" type="button" data-camera-close aria-label="Close the camera">${icon("x-line")}</button>
        <button class="camera-pill" type="button" data-camera-flash>${icon("zap", "is-16")}<span data-flash-label>Auto</span></button>
        <button class="camera-round" type="button" data-camera-flip aria-label="Switch camera">${icon("flip-camera")}</button>
      </div>
      <p class="camera-rec" data-camera-rec hidden><span class="rec-dot"></span><span data-rec-time>0:00</span></p>
      <div class="camera-bottom" data-camera-live>
        <p class="camera-hint" data-camera-hint>Tap to take a photo · hold for video</p>
        <button class="shutter" type="button" data-shutter aria-label="Take a photo"><span></span></button>
        <div class="camera-modes" role="tablist"><button type="button" role="tab" aria-selected="true" data-camera-mode="photo">Photo</button><button type="button" role="tab" aria-selected="false" data-camera-mode="video">Video</button></div>
      </div>
      <div class="camera-bottom is-review" data-camera-review hidden>
        <p class="camera-hint">Saved to your phone as well</p>
        <div class="camera-review-btns"><button class="btn btn-secondary" type="button" data-camera-retake>Retake</button><button class="btn btn-white" type="button" data-camera-use>Use Photo</button></div>
      </div>
    </section>

    <div class="sheet-overlay" data-overlay="share-other" hidden>
      <div class="connect-dim" data-overlay-close></div>
      <div class="option-sheet confirm-sheet" role="dialog" aria-modal="true" aria-labelledby="share-other-title">
        <span class="connect-grabber" aria-hidden="true"></span>
        <h2 id="share-other-title" class="confirm-title is-small">Share to Another Family</h2>
        <p class="body-small" data-share-other-sub></p>
        <div class="group-card pick-card" data-share-other-list></div>
        <button class="btn btn-primary" type="button" data-share-other-go></button>
      </div>
    </div>

    <div class="sheet-overlay dialog-layer" data-overlay="hide" hidden>
      <div class="connect-dim" data-overlay-close></div>
      <div class="dialog-card" role="alertdialog" aria-modal="true" aria-labelledby="hide-title" aria-describedby="hide-body">
        <h2 id="hide-title" class="dialog-title">Hide this moment?</h2>
        <p id="hide-body" class="body-small center">Hidden moments disappear from your feed only. Nobody else is told.</p>
        <button class="btn btn-primary" type="button" data-hide="moment">Hide This Moment</button>
        <button class="btn btn-tertiary is-pink" type="button" data-hide="person"></button>
        <button class="btn btn-tertiary is-pink" type="button" data-hide="community" hidden></button>
        <button class="btn btn-tertiary" type="button" data-overlay-close>Cancel</button>
      </div>
    </div>

    <div class="sheet-overlay" data-overlay="report" hidden>
      <div class="connect-dim" data-overlay-close></div>
      <div class="option-sheet confirm-sheet report-sheet" role="dialog" aria-modal="true" aria-labelledby="report-title">
        <span class="connect-grabber" aria-hidden="true"></span>
        <div data-report-step="1">
          <h2 id="report-title" class="confirm-title is-small">Report this moment</h2>
          <p class="body-small">Your report is private. The person is not told. If someone is in danger, call 000 first.</p>
          <div class="report-list">${REASONS.map((r) => `<button class="report-row" type="button" data-report-reason="${r}">${r}${chevron}</button>`).join("")}</div>
        </div>
        <div data-report-step="2" hidden>
          <h2 class="confirm-title is-small">Anything else? <span class="caption-optional">(optional)</span></h2>
          <p class="body-small">Reporting: <b data-report-chosen></b> · <button class="link-btn is-inline" type="button" data-report-change>Change</button></p>
          <textarea class="field-box is-glass report-note" rows="4" maxlength="500" placeholder="Tell us what is wrong, if you like…" data-report-note></textarea>
          <p class="hint">Staff at TeaTime read every report within a day.</p>
          <button class="btn btn-primary" type="button" data-report-send>Send Report</button>
          <button class="btn btn-tertiary" type="button" data-report-change>Back</button>
        </div>
        <div data-report-step="3" hidden>
          <h2 class="confirm-title is-small">Thanks for telling us</h2>
          <p class="body-small">We’ll look at this moment soon and take it down if it breaks the rules. You won’t see it while we check.</p>
          <button class="btn btn-primary" type="button" data-overlay-close>Done</button>
          <button class="btn btn-tertiary" type="button" data-report-hide-person></button>
        </div>
      </div>
    </div>

    <div class="sheet-overlay" data-overlay="comments" hidden>
      <div class="connect-dim" data-overlay-close></div>
      <form class="option-sheet comments-sheet" id="comment-form" role="dialog" aria-modal="true" aria-labelledby="comments-title" novalidate>
        <span class="connect-grabber" aria-hidden="true"></span>
        <h2 id="comments-title" class="comments-title" data-comments-title>Comments</h2>
        <div class="comments-list" data-comments-list></div>
        <p class="reply-strip" data-reply-strip hidden><span>Replying to <b data-reply-name></b></span><button type="button" data-reply-cancel aria-label="Stop replying">×</button></p>
        <div class="composer">
          <span class="composer-avatar" data-composer-avatar></span>
          <label class="composer-field"><span class="sr-only">Add a comment</span><input name="text" type="text" maxlength="300" autocomplete="off" placeholder="Add a comment…" enterkeyhint="send"><span class="composer-tools" aria-hidden="true">${icon("at-sign", "is-18")}${icon("smile", "is-18")}</span></label>
          <button class="composer-send" type="submit" aria-label="Send" hidden><img src="assets/icon-send-line.svg" alt="" width="20" height="20"></button>
        </div>
      </form>
    </div>

    <div class="sheet-overlay" data-overlay="pick-families" hidden>
      <div class="connect-dim" data-overlay-close></div>
      <div class="option-sheet confirm-sheet" role="dialog" aria-modal="true" aria-labelledby="pick-families-title">
        <span class="connect-grabber" aria-hidden="true"></span>
        <h2 id="pick-families-title" class="confirm-title is-small">Sharing to</h2>
        <p class="body-small">Choose one or more families</p>
        <div class="group-card pick-card" data-pick-families-list></div>
        <button class="btn btn-primary" type="button" data-pick-families-done>Done</button>
      </div>
    </div>

    <div class="sheet-overlay" data-overlay="albums" hidden>
      <div class="connect-dim" data-overlay-close></div>
      <div class="option-sheet albums-sheet" role="dialog" aria-modal="true" aria-label="Albums">
        <span class="connect-grabber" aria-hidden="true"></span>
        ${ALBUMS.map((a) => a ? `<button class="album-row" type="button" data-album="${a[0]}"><span class="album-thumb" style="background-image:url(assets/photo-${PICKER_PHOTOS[a[0].length % PICKER_PHOTOS.length]}.png)"></span><span class="row-text"><span class="row-title">${a[0]}</span><span class="row-sub">${a[1]}</span></span></button>` : `<p class="list-label caps">My albums</p>`).join("")}
      </div>
    </div>

    <div class="sheet-overlay dialog-layer" data-overlay="photos-add" hidden>
      <div class="connect-dim"></div>
      <div class="system-alert" role="alertdialog" aria-modal="true" aria-labelledby="photos-add-title">
        <div class="system-alert-text"><h2 id="photos-add-title">Allow “TeaTime” to Add to Your Photos?</h2><p>This lets you keep moments on your phone. TeaTime can only add photos, not see them.</p></div>
        <button type="button" data-photos-add="no">Don’t Allow</button>
        <button type="button" class="strong" data-photos-add="yes">Allow</button>
      </div>
    </div>

    <div class="toast toast-undo" role="status" aria-live="polite" data-undo-toast hidden><span data-undo-text></span><button type="button" data-undo>Undo</button></div>`);
  ROUTES.push("edit-moment", "saved-locked", "camera");

  // The More sheet gets the rows from the Figma brief (Unlock when locked; Report and Hide on someone else's moment).
  const more = device.querySelector('[data-overlay="more"] .option-sheet');
  more.querySelector("[data-todo='Editing a moment']").outerHTML = `<button class="option-row" type="button" data-mine-only data-more-action="edit"><img src="assets/sheet-edit.svg" alt="" width="22" height="22">Edit Moment</button>`;
  more.querySelector("[data-share-other]").insertAdjacentHTML("beforeend", `<small class="option-note" data-share-other-note hidden>You’re in one family</small>`);
  more.querySelector('[data-more-action="delete"]').insertAdjacentHTML("beforebegin", `
    <button class="option-row is-brand" type="button" data-locked-only data-more-action="unlock">${icon("unlock")}Unlock Moment</button>
    <button class="option-row" type="button" data-others-only data-more-action="report">${icon("flag")}Report</button>
    <button class="option-row" type="button" data-others-only data-more-action="hide">${icon("eye-off")}Hide</button>`);
  // Camera tile and the album pill on the picker; Sharing to on New moment.
  device.querySelector('[data-screen="picker"] .album-pill').removeAttribute("data-todo");
  device.querySelector('[data-screen="picker"] .album-pill').dataset.albums = "";
  device.querySelector('[data-screen="moment"] .share-to').removeAttribute("data-todo");
  device.querySelector('[data-screen="moment"] .share-to').dataset.chooseFamilies = "";

  /* ---------- Finding a moment (family feed or the care community's posts) ---------- */

  function findMoment(id) {
    const m = momentById(id);
    if (m) return m;
    const care = families().find((f) => f.community);
    return care ? communityPosts(care).find((x) => x.id === id) : null;
  }
  const authorOf = (m) => (m.kind === "community" ? m.author : m.author);

  /* ---------- More sheet ---------- */

  openMoreSheet = (id) => {
    const m = findMoment(id);
    if (!m) return;
    const mine = isMineMoment(m);
    const f = currentFamily();
    const others = families().filter((x) => x.id !== f?.id);
    openOverlay("more", (layer) => {
      layer.dataset.moment = id;
      layer.querySelectorAll("[data-mine-only]").forEach((b) => { b.hidden = !mine; });
      layer.querySelectorAll("[data-others-only]").forEach((b) => { b.hidden = mine; });
      // Unlock: only on your own locked moment, and only if you're the admin (members can't subscribe).
      layer.querySelector("[data-locked-only]").hidden = !(mine && m.locked && f?.role !== "member");
      const share = layer.querySelector("[data-share-other]");
      share.hidden = !mine;
      share.disabled = !others.length;
      layer.querySelector("[data-share-other-note]").hidden = !!others.length;
    });
  };

  /* ---------- Toast with Undo ---------- */

  const undoEl = device.querySelector("[data-undo-toast]");
  let undoFn = null, undoTimer = null;
  function undoToast(text, fn) {
    undoFn = fn;
    undoEl.querySelector("[data-undo-text]").textContent = text;
    undoEl.hidden = false;
    clearTimeout(undoTimer);
    undoTimer = setTimeout(() => { undoEl.hidden = true; undoFn = null; }, 5000);
  }
  const refreshHome = () => { if (location.hash === "#home") renderHome("home", device.querySelector('[data-screen="home"]')); };

  /* ---------- Save to phone (SV0–SV3) ---------- */

  function startSave(id) {
    const m = findMoment(id);
    if (!m) return;
    const go = () => ((m.count || m.photos.length) > 1 ? openSaveSheet(id) : toast("Saved to your phone"));
    if (!loadSession().photosAddAllowed) { pendingSave = go; return openOverlay("photos-add"); }
    go();
  }
  let pendingSave = null;

  /* ---------- Share to another family (SH1–SH3) ---------- */

  let shareDraft = new Set();
  const planLine = (f) => f.plan || loadSession().subscribed || f.community ? "on a plan" : freeUploadsLeft() ? `${plural(freeUploadsLeft(), "free upload")} left` : "no free uploads left · will wait";
  function openShareOther(id) {
    const m = findMoment(id);
    const sharedTo = m.sharedTo || [currentFamily().id];
    shareDraft = new Set();
    openOverlay("share-other", (layer) => {
      layer.dataset.moment = id;
      const already = families().filter((f) => sharedTo.includes(f.id));
      const all = families().every((f) => sharedTo.includes(f.id));
      layer.querySelector("[data-share-other-sub]").textContent = all ? "This moment is already with all your families" : `Already shared with ${already.map((f) => f.name).join(" and ")}`;
      paintShareOther(layer);
    });
  }
  function paintShareOther(layer) {
    const m = findMoment(layer.dataset.moment);
    const sharedTo = m.sharedTo || [currentFamily().id];
    const list = families();
    layer.querySelector("[data-share-other-list]").innerHTML = list.map((f) => {
      const done = sharedTo.includes(f.id);
      const on = done || shareDraft.has(f.id);
      return `<button class="group-row${done ? " is-done" : ""}" type="button" role="checkbox" aria-checked="${on}" ${done ? "disabled" : `data-share-pick="${f.id}"`}>
        <span class="member-disc" style="background:${tintFor(f.name)}">${familyInitial(f)}</span>
        <span class="row-text"><span class="row-title">${escapeHtml(f.name)}</span><span class="row-sub">${done ? "Already shared" : `${plural(f.members.length, "member")} · ${planLine(f)}`}</span></span>
        <span class="check-box" aria-hidden="true"></span></button>`;
    }).join("");
    const left = list.filter((f) => !sharedTo.includes(f.id));
    const btn = layer.querySelector("[data-share-other-go]");
    const picked = left.filter((f) => shareDraft.has(f.id));
    btn.disabled = !!left.length && !picked.length;
    btn.textContent = !left.length ? "Done" : !picked.length ? "Choose a Family" : picked.length === 1 ? `Share to ${picked[0].name}` : `Share to ${picked.length} Families`;
  }
  function doShareOther(layer) {
    const id = layer.dataset.moment;
    const m = findMoment(id);
    const picked = families().filter((f) => shareDraft.has(f.id));
    closeOverlays();
    if (!picked.length) return;
    const sharedTo = [...(m.sharedTo || [currentFamily().id]), ...picked.map((f) => f.id)];
    updateFamily(currentFamily().id, (fam) => ({ moments: fam.moments.map((x) => (x.id === id ? { ...x, sharedTo } : x)) }));
    picked.forEach((f) => {
      const waits = !(f.plan || loadSession().subscribed || f.community) && !freeUploadsLeft();
      updateFamily(f.id, (fam) => ({ moments: [{ ...m, id: `${m.id}-${f.id}`, sharedTo, locked: waits, liked: false }, ...fam.moments] }));
    });
    toast(picked.length === 1 ? `Shared to ${picked[0].name}` : `Shared to ${picked.length} families`);
  }

  /* ---------- Hide (HD1–HD4) and Report (RP1–RP3) ---------- */

  const hidden = () => ({ moments: [], people: [], communities: [], ...(loadSession().hidden || {}) });
  function hideWhat(kind, m) {
    const before = hidden();
    const h = hidden();
    if (kind === "moment") h.moments.push(m.id);
    if (kind === "person") h.people.push(m.author);
    if (kind === "community") h.communities.push(m.author);
    saveSession({ hidden: h });
    refreshHome();
    undoToast(kind === "moment" ? "Moment hidden" : `${kind === "person" ? `${firstOf(m.author)}’s` : `${m.author}’s`} moments are hidden`, () => { saveSession({ hidden: before }); refreshHome(); });
  }
  function openHide(id) {
    const m = findMoment(id);
    openOverlay("hide", (layer) => {
      layer.dataset.moment = id;
      const community = m.kind === "community";
      const p = layer.querySelector('[data-hide="person"]');
      p.hidden = community;
      p.textContent = `Hide All Moments from ${firstOf(m.author)}`;
      const c = layer.querySelector('[data-hide="community"]');
      c.hidden = !community;
      c.textContent = `Hide All from ${m.author}`;
    });
  }
  let reportReason = null;
  function reportStep(n) {
    const layer = device.querySelector('[data-overlay="report"]');
    layer.querySelectorAll("[data-report-step]").forEach((s) => { s.hidden = s.dataset.reportStep !== String(n); });
    layer.querySelector(`[data-report-step="${n}"] button, [data-report-step="${n}"] textarea`)?.focus({ preventScroll: true });
  }
  function openReport(id) {
    reportReason = null;
    openOverlay("report", (layer) => {
      layer.dataset.moment = id;
      layer.querySelector("[data-report-note]").value = "";
      const m = findMoment(id);
      layer.querySelector("[data-report-hide-person]").textContent = m.kind === "community" ? `Also Hide ${m.author}` : `Also Hide ${firstOf(m.author)}’s Moments`;
    });
    reportStep(1);
  }

  /* ---------- Comments (CM0–CM6) ---------- */

  const SEED = {
    j1: [{ id: "c-t", who: "Tom Johnson", ago: "2h", text: "Look at everyone! Best Christmas in ages 🎄", likes: 3, replies: [{ id: "c-t1", who: "Priya Johnson", ago: "1h", text: "@Tom Johnson he is huge now 😂", likes: 1 }, { id: "c-t2", who: "Ed Johnson", ago: "45m", text: "@Tom Johnson Mum loved seeing everyone", likes: 0 }] }, { id: "c-p", who: "Priya Johnson", ago: "1h", text: "Nan looks so happy here ❤️", likes: 1 }],
    j2: [{ id: "c-s", who: "Sarah Johnson", ago: "3h", text: "That lunch! Save me some next time 🥂", likes: 2 }],
    n1: [{ id: "c-b", who: "Joan Smith", ago: "5h", text: "Lovely afternoon, thank you all ☕", likes: 4 }],
    c1: [{ id: "c-c", who: "Ana (carer)", ago: "1h", text: "Margaret planted the pink ones herself!", likes: 6 }],
  };
  window.commentsFor = (m) => (loadSession().comments || {})[m.id] || SEED[m.id.replace(/-\w+$/, "")] || [];
  let commentFor = null, replyTo = null, openThreads = new Set();
  function openComments(id) {
    commentFor = id;
    replyTo = null;
    openThreads = new Set();
    openOverlay("comments", (layer) => {
      layer.querySelector("[data-composer-avatar]").innerHTML = typeof myAvatarMarkup === "function" ? myAvatarMarkup("") : "";
      paintComments(layer);
    });
    const form = document.getElementById("comment-form");
    form.text.value = "";
    paintComposer();
  }
  const commentRow = (c, reply) => `
    <div class="comment${reply ? " is-reply" : ""}">
      <span class="member-disc ${reply ? "is-sm" : ""}" style="background:${tintFor(c.who)}">${escapeHtml(c.who[0])}</span>
      <div class="comment-main">
        <p class="comment-meta">${escapeHtml(c.who)} · ${escapeHtml(c.ago || "Just now")}</p>
        <p class="comment-text">${escapeHtml(c.text).replace(/@([A-Z][a-z]+ [A-Z][a-z]+)/g, '<span class="mention">@$1</span>')}</p>
        <p class="comment-actions"><button type="button" data-reply="${escapeHtml(c.who)}" data-reply-to="${c.id}">Reply</button>${!reply && (c.replies || []).length ? `<button type="button" class="is-pink" data-thread="${c.id}">${openThreads.has(c.id) ? "Hide Replies" : `View ${plural(c.replies.length, "Reply").replace("Replys", "Replies")}`}</button>` : ""}</p>
      </div>
      <button class="comment-heart" type="button" aria-pressed="${!!c.liked}" aria-label="Love this comment" data-heart="${c.id}"><span class="mask-icon" style="--icon:url(assets/icon-heart.svg)"></span><span>${(c.likes || 0) + (c.liked ? 1 : 0) || ""}</span></button>
    </div>`;
  function paintComments(layer = device.querySelector('[data-overlay="comments"]')) {
    const m = findMoment(commentFor);
    const list = commentsFor(m);
    const n = list.reduce((k, c) => k + 1 + (c.replies || []).length, 0);
    layer.querySelector("[data-comments-title]").textContent = n ? plural(n, "comment") : "Comments";
    const tv = tvOnList(currentFamily())[0];
    layer.querySelector("[data-comments-list]").innerHTML = list.length
      ? list.map((c) => commentRow(c) + (openThreads.has(c.id) ? (c.replies || []).map((r) => commentRow(r, true)).join("") : "")).join("")
      : `<div class="comments-empty"><p class="row-title">No comments yet</p><p class="body-small center">Say something nice. ${tv && !unnamedTv(tv) ? `${ownerOf(tv.name)} sees` : "The family sees"} comments under the moment on the TV.</p></div>`;
    const strip = layer.querySelector("[data-reply-strip]");
    strip.hidden = !replyTo;
    if (replyTo) strip.querySelector("[data-reply-name]").textContent = replyTo.who;
  }
  function saveComments(m, list) { saveSession({ comments: { ...(loadSession().comments || {}), [m.id]: list } }); }
  function paintComposer() {
    const form = document.getElementById("comment-form");
    form.querySelector(".composer-send").hidden = !form.text.value.trim();
  }
  const commentForm = document.getElementById("comment-form");
  commentForm.addEventListener("input", paintComposer);
  commentForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = commentForm.text.value.trim();
    if (!text) return;
    const m = findMoment(commentFor);
    const list = structuredClone(commentsFor(m));
    const c = { id: `c${Date.now()}`, who: meName(), ago: "Just now", text, likes: 0 };
    if (replyTo) { const parent = list.find((x) => x.id === replyTo.id) || list.find((x) => (x.replies || []).some((r) => r.id === replyTo.id)); (parent.replies ||= []).push(c); openThreads.add(parent.id); }
    else list.push(c);
    saveComments(m, list);
    replyTo = null;
    commentForm.text.value = "";
    commentForm.text.blur();
    paintComposer();
    paintComments();
    const list2 = device.querySelector("[data-comments-list]");
    list2.scrollTop = list2.scrollHeight;
    // The count on the rail follows.
    const btn = device.querySelector(`[data-moment="${m.id}"] [data-comments]`);
    if (btn) btn.innerHTML = `<img src="assets/icon-message-circle.svg" alt=""><span>${commentCount(m)}</span>`;
  });

  /* ---------- Edit moment (ED1–ED3) ---------- */

  ENTER["edit-moment"] = (_, scr) => {
    const s = loadSession();
    const m = momentById(s.editMoment);
    if (!m) return go("home", { replace: true });
    if (!s.editDraft || s.editDraft.id !== m.id) saveSession({ editDraft: { id: m.id, photos: m.photos.slice(0, 10), caption: m.caption || "", at: 0 } });
    const f = currentFamily();
    scr.querySelector("[data-edit-family]").textContent = f.name;
    scr.querySelector("[data-edit-initial]").textContent = familyInitial(f);
    scr.querySelector("textarea").value = loadSession().editDraft.caption;
    paintEdit();
  };
  function paintEdit() {
    const scr = device.querySelector('[data-screen="edit-moment"]');
    const d = loadSession().editDraft;
    const m = momentById(d.id);
    const at = Math.min(d.at, d.photos.length - 1);
    scr.querySelector("[data-edit-preview]").src = photoSrc(d.photos[at]);
    scr.querySelector("[data-edit-counter]").textContent = `${at + 1}/${d.photos.length}`;
    scr.querySelector("[data-edit-thumbs]").innerHTML = d.photos.map((p, i) => `
      <span class="edit-thumb${i === at ? " is-on" : ""}"><button type="button" data-edit-at="${i}" aria-label="Photo ${i + 1}"><img src="${photoSrc(p)}" alt=""></button>
        ${d.photos.length > 1 ? `<button class="edit-x" type="button" data-edit-remove="${i}" aria-label="Remove photo ${i + 1}">×</button>` : ""}</span>`).join("")
      + (d.photos.length < 10 ? `<button class="edit-add" type="button" data-edit-add aria-label="Add a photo"><img src="assets/icon-plus.svg" alt="" width="20" height="20"></button>` : "");
    const changed = d.caption.trim() !== (m.caption || "") || d.photos.join() !== m.photos.slice(0, 10).join();
    scr.querySelector("[type=submit]").disabled = !changed;
  }
  const editMomentForm = document.getElementById("edit-moment-form");
  editMomentForm.addEventListener("input", () => { saveSession({ editDraft: { ...loadSession().editDraft, caption: editMomentForm.caption.value } }); paintEdit(); });
  editMomentForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = loadSession().editDraft;
    const f = currentFamily();
    updateFamily(f.id, (fam) => ({ moments: fam.moments.map((m) => {
      if (m.id !== d.id) return m;
      const removed = m.photos.slice(0, 10).length - d.photos.length;
      const count = m.kind === "bulk" ? Math.max(d.photos.length, (m.count || 0) - removed) : d.photos.length;
      return { ...m, photos: d.photos, count, caption: d.caption.trim(), meta: m.kind === "bulk" ? m.meta.replace(/^\d+ photos/, `${count} photos`) : `Just now · ${plural(count, "photo")}` };
    }) }));
    saveSession({ editDraft: null });
    go("home");
    toast("Moment updated");
  });

  /* ---------- New moment: families (M1–M3), last free upload (S1), Save for later (S3, S4) ---------- */

  const shareTo = () => { const ids = loadSession().shareTo || []; const ok = ids.filter((id) => families().some((f) => f.id === id)); return ok.length ? ok : [currentFamily()?.id].filter(Boolean); };
  const waitsIn = (f) => !(f.plan || loadSession().subscribed || f.community) && needsPaywall();
  const momentEnter = ENTER.moment;
  ENTER.moment = (route, scr) => {
    momentEnter(route, scr);
    if (!(loadSession().picked || []).length) return;
    const list = families();
    const ids = shareTo();
    const picked = list.filter((f) => ids.includes(f.id));
    const multi = picked.length > 1;
    const card = scr.querySelector(".share-to");
    card.disabled = list.length < 2;
    card.querySelector('img[src*="chevron"]').hidden = list.length < 2;
    if (multi) {
      const wait = picked.filter(waitsIn).length;
      scr.querySelector("[data-family-name]").textContent = `${picked.length} families`;
      scr.querySelector("[data-family-initial-share]").textContent = String(picked.length);
      scr.querySelector("[data-share-sub]").textContent = wait ? `${picked.length - wait} will get it now · ${wait} will wait to send` : "All of them get it now";
    } else if (!noLimit() && freeUploadsLeft() === 1) {
      scr.querySelector("[data-share-sub]").textContent = "Last free upload";
    } else if (needsPaywall()) {
      scr.querySelector("[data-share-sub]").textContent = "No free uploads left";
    }
    if (list.length > 1) scr.querySelector("[data-share-sub]").textContent = `Change · ${scr.querySelector("[data-share-sub]").textContent}`;
    // Where it plays: the TVs of the families that get it now (a family on its own plan never waits).
    const now = picked.filter((f) => !waitsIn(f));
    const tvLine = scr.querySelector("[data-share-tv]");
    if (multi || (now.length && tvLine.classList.contains("is-locked"))) {
      const tvs = now.flatMap((f) => tvOnList(f));
      tvLine.classList.toggle("is-locked", !now.length);
      tvLine.querySelector("span").textContent = !now.length ? "Arrives locked: subscribe to play it on the TV" : tvs.length > 1 ? `Plays on ${tvs.length} TVs now` : tvs.length ? `Plays on ${tvs[0].name} now` : "Plays once a TV is connected";
    }
    // No free uploads left anywhere: it's kept, waiting to send, rather than shared (S3).
    const allWait = picked.every(waitsIn);
    scr.querySelector("[type=submit]").textContent = allWait ? "Save for Later" : "Share";
  };
  function openPickFamilies() {
    const draft = new Set(shareTo());
    openOverlay("pick-families", (layer) => { layer._draft = draft; paintPickFamilies(layer); });
  }
  function paintPickFamilies(layer) {
    layer.querySelector("[data-pick-families-list]").innerHTML = families().map((f) => `
      <button class="group-row" type="button" role="checkbox" aria-checked="${layer._draft.has(f.id)}" data-pick-family="${f.id}">
        <span class="member-disc" style="background:${tintFor(f.name)}">${familyInitial(f)}</span>
        <span class="row-text"><span class="row-title">${escapeHtml(f.name)}</span><span class="row-sub">${plural(f.members.length, "member")} · ${planLine(f)}</span></span>
        <span class="check-box" aria-hidden="true"></span></button>`).join("");
    layer.querySelector("[data-pick-families-done]").disabled = !layer._draft.size;
  }
  const baseFinish = finishMoment;
  finishMoment = (moment) => {
    const ids = shareTo();
    const picked = families().filter((f) => ids.includes(f.id));
    const here = currentFamily();
    const waits = picked.map(waitsIn);
    const lockedHere = waitsIn(here);
    // A family on its own plan never waits (the account's free uploads don't apply to it).
    const sub = loadSession().subscribed;
    if (here.plan || here.community) saveSession({ subscribed: true });
    baseFinish(moment);
    if (here.plan || here.community) saveSession({ subscribed: sub });
    // The same moment lands in the other families chosen (waiting where they have no plan and no free uploads).
    const extra = picked.filter((f) => f.id !== here.id);
    extra.forEach((f, k) => updateFamily(f.id, (fam) => ({ moments: [{ id: `m${Date.now()}-${f.id}`, kind: "own", author: meName(), likes: 0, photos: moment.photos, count: moment.photos.length, meta: `Just now · ${plural(moment.photos.length, "photo")}`, caption: moment.caption, locked: waitsIn(f), sharedTo: ids }, ...fam.moments] })));
    saveSession({ shareTo: null, lastShareFams: picked.map((f, k) => ({ name: f.name, waits: waits[k] })) });
    if (lockedHere && waits.every(Boolean)) { toastEl.hidden = true; go("saved-locked", { replace: true }); }
    else if (extra.length) { toastEl.hidden = true; go("shared", { replace: true }); }
  };
  ENTER["saved-locked"] = (_, scr) => {
    const f = currentFamily();
    const tv = tvOnList(f)[0];
    scr.querySelector("[data-saved-locked-sub]").textContent = `It’s safe in ${f?.name || "your family"}. Subscribe to send it to the family${tv ? ` and to ${tv.name}` : ""}.`;
  };
  const sharedEnter = ENTER.shared;
  ENTER.shared = (route, scr) => {
    sharedEnter(route, scr);
    const fams = loadSession().lastShareFams || [];
    if (fams.length < 2) return;
    const now = fams.filter((f) => !f.waits).map((f) => f.name);
    const wait = fams.filter((f) => f.waits).map((f) => f.name);
    const and = (l) => l.length > 1 ? `${l.slice(0, -1).join(", ")} and ${l.at(-1)}` : l[0];
    scr.querySelector("[data-shared-title]").textContent = `Shared to ${fams.length} families`;
    scr.querySelector("[data-shared-sub]").textContent = [now.length ? `It’s with ${and(now)} now.` : "", wait.length ? `${and(wait)} will get it when they subscribe.` : ""].filter(Boolean).join(" ");
    scr.querySelector("[data-last-free]").hidden = true;
  };

  /* ---------- Camera (U2, U2v, U2r) ---------- */

  const cam = { mode: "photo", state: "live", t: 0, timer: null, holdTimer: null, flash: 0, shot: "hero" };
  const FLASH = ["Auto", "On", "Off"];
  ENTER.camera = (_, scr) => { cam.state = "live"; cam.mode = "photo"; paintCamera(scr); };
  function paintCamera(scr = device.querySelector('[data-screen="camera"]')) {
    scr.classList.toggle("is-recording", cam.state === "rec");
    scr.querySelector("[data-camera-live]").hidden = cam.state === "review";
    scr.querySelector("[data-camera-review]").hidden = cam.state !== "review";
    scr.querySelector("[data-camera-rec]").hidden = cam.state !== "rec";
    scr.querySelector(".camera-top").hidden = cam.state === "rec";
    scr.querySelector("[data-camera-flash]").hidden = scr.querySelector("[data-camera-flip]").hidden = cam.state === "review";
    scr.querySelector("[data-camera-hint]").textContent = cam.state === "rec" ? "Up to 60 seconds · tap to stop" : cam.mode === "video" ? "Tap to start recording" : "Tap to take a photo · hold for video";
    scr.querySelectorAll("[data-camera-mode]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.cameraMode === cam.mode)));
    scr.querySelector("[data-shutter]").classList.toggle("is-video", cam.mode === "video" || cam.state === "rec");
    scr.querySelector("[data-shutter]").setAttribute("aria-label", cam.state === "rec" ? "Stop recording" : cam.mode === "video" ? "Start recording" : "Take a photo");
    scr.querySelector("[data-camera-use]").textContent = cam.shotKind === "video" ? "Use Video" : "Use Photo";
    scr.querySelector("[data-flash-label]").textContent = FLASH[cam.flash];
    scr.querySelector("[data-camera-view]").src = photoSrc(cam.state === "review" ? cam.shot : cam.front ? "birthday" : "hero");
  }
  function startRec() {
    cam.state = "rec"; cam.t = 0;
    const el = device.querySelector("[data-rec-time]");
    el.textContent = "0:00";
    cam.timer = setInterval(() => { cam.t += 1; el.textContent = `0:${String(cam.t).padStart(2, "0")}`; if (cam.t >= 60) stopRec(); }, 1000);
    timers.push(cam.timer);
    paintCamera();
  }
  function stopRec() { clearInterval(cam.timer); cam.shotKind = "video"; cam.shot = cam.front ? "birthday" : "hero"; cam.state = "review"; paintCamera(); }
  function takePhoto() { cam.shotKind = "photo"; cam.shot = cam.front ? "birthday" : "hero"; cam.state = "review"; const v = device.querySelector('[data-screen="camera"]'); v.classList.add("is-flash"); setTimeout(() => v.classList.remove("is-flash"), 180); paintCamera(); }
  // Hold the shutter in Photo mode for video.
  device.addEventListener("pointerdown", (e) => {
    if (!e.target.closest("[data-shutter]") || cam.mode !== "photo" || cam.state !== "live") return;
    cam.held = false;
    cam.holdTimer = setTimeout(() => { cam.held = true; startRec(); }, 420);
  });
  device.addEventListener("pointerup", (e) => {
    if (!e.target.closest("[data-shutter]")) return;
    clearTimeout(cam.holdTimer);
    if (cam.held && cam.state === "rec") { cam.held = "stopped"; stopRec(); }
  });
  function cameraDone() {
    const to = loadSession().cameraFor;
    saveSession({ cameraFor: null });
    if (to === "profile") { go("edit-profile"); setTimeout(() => window.setProfilePhotoDraft?.("camera"), 50); return; }
    const picked = [...(loadSession().picked || [])];
    if (picked.length >= PICK_LIMIT) return toast("Up to 10 photos or videos per moment");
    saveSession({ picked: [...picked, cam.shot] });
    go("moment");
  }

  /* ---------- Clicks ---------- */

  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-more-action], [data-save], [data-photos-add], [data-share-pick], [data-share-other-go], [data-hide], [data-report-reason], [data-report-change], [data-report-send], [data-report-hide-person], [data-comments], [data-reply], [data-reply-cancel], [data-thread], [data-heart], [data-edit-moment], [data-edit-at], [data-edit-remove], [data-edit-add], [data-choose-families], [data-pick-family], [data-pick-families-done], [data-albums], [data-album], [data-undo], [data-camera-close], [data-camera-flash], [data-camera-flip], [data-camera-mode], [data-shutter], [data-camera-retake], [data-camera-use], [data-picker-camera]");
    if (!el) return;
    const layer = el.closest("[data-overlay]");
    const momentId = layer?.dataset.moment || el.closest("[data-moment]")?.dataset.moment;
    const act = el.dataset.moreAction;
    // Let the app's own handlers do Delete (and Save inside the save sheet's grid is a different button).
    if (act === "delete") return;
    e.stopPropagation();
    if (act) {
      closeOverlays();
      if (act === "save") startSave(momentId);
      else if (act === "edit") { saveSession({ editMoment: momentId, editDraft: null }); go("edit-moment"); }
      else if (act === "share-other") openShareOther(momentId);
      else if (act === "copy") { navigator.clipboard?.writeText(`https://teatime.family/m/${momentId}`).catch(() => {}); toast("Link copied"); }
      else if (act === "unlock") openPaywall();
      else if (act === "report") openReport(momentId);
      else if (act === "hide") openHide(momentId);
    } else if (el.hasAttribute("data-save")) {
      startSave(momentId);
    } else if (el.dataset.photosAdd) {
      closeOverlays();
      if (el.dataset.photosAdd === "yes") { saveSession({ photosAddAllowed: true }); pendingSave?.(); }
      else toast("TeaTime can’t save without that. You can allow it in your phone’s Settings.");
      pendingSave = null;
    } else if (el.dataset.sharePick) {
      shareDraft.has(el.dataset.sharePick) ? shareDraft.delete(el.dataset.sharePick) : shareDraft.add(el.dataset.sharePick);
      paintShareOther(layer);
    } else if (el.hasAttribute("data-share-other-go")) {
      doShareOther(layer);
    } else if (el.dataset.hide) {
      const m = findMoment(momentId);
      closeOverlays();
      hideWhat(el.dataset.hide, m);
    } else if (el.dataset.reportReason) {
      reportReason = el.dataset.reportReason;
      layer.querySelector("[data-report-chosen]").textContent = reportReason;
      reportStep(2);
    } else if (el.hasAttribute("data-report-change")) {
      reportStep(1);
    } else if (el.hasAttribute("data-report-send")) {
      // Reported: out of their feed while TeaTime checks it.
      const h = hidden();
      h.moments.push(momentId);
      saveSession({ hidden: h });
      refreshHome();
      reportStep(3);
    } else if (el.hasAttribute("data-report-hide-person")) {
      const m = findMoment(momentId);
      closeOverlays();
      hideWhat(m.kind === "community" ? "community" : "person", m);
    } else if (el.hasAttribute("data-comments")) {
      openComments(momentId);
    } else if (el.dataset.reply) {
      replyTo = { id: el.dataset.replyTo, who: el.dataset.reply };
      const input = document.getElementById("comment-form").text;
      input.value = `@${el.dataset.reply} `;
      paintComments();
      paintComposer();
      input.focus();
    } else if (el.hasAttribute("data-reply-cancel")) {
      replyTo = null;
      document.getElementById("comment-form").text.value = "";
      paintComments();
      paintComposer();
    } else if (el.dataset.thread) {
      openThreads.has(el.dataset.thread) ? openThreads.delete(el.dataset.thread) : openThreads.add(el.dataset.thread);
      paintComments();
    } else if (el.dataset.heart) {
      const m = findMoment(commentFor);
      const list = structuredClone(commentsFor(m));
      const c = list.flatMap((x) => [x, ...(x.replies || [])]).find((x) => x.id === el.dataset.heart);
      c.liked = !c.liked;
      saveComments(m, list);
      paintComments();
    } else if (el.hasAttribute("data-edit-moment")) {
      saveSession({ editMoment: momentId, editDraft: null });
      go("edit-moment");
    } else if (el.dataset.editAt) {
      saveSession({ editDraft: { ...loadSession().editDraft, at: Number(el.dataset.editAt) } });
      paintEdit();
    } else if (el.dataset.editRemove) {
      const d = loadSession().editDraft;
      const photos = d.photos.filter((_, i) => i !== Number(el.dataset.editRemove));
      saveSession({ editDraft: { ...d, photos, at: Math.min(d.at, photos.length - 1) } });
      paintEdit();
    } else if (el.hasAttribute("data-edit-add")) {
      const d = loadSession().editDraft;
      const next = PICKER_PHOTOS.find((p) => !d.photos.includes(p)) || PICKER_PHOTOS[d.photos.length % PICKER_PHOTOS.length];
      saveSession({ editDraft: { ...d, photos: [...d.photos, next], at: d.photos.length } });
      paintEdit();
    } else if (el.hasAttribute("data-choose-families")) {
      openPickFamilies();
    } else if (el.dataset.pickFamily) {
      const d = layer._draft;
      d.has(el.dataset.pickFamily) ? d.delete(el.dataset.pickFamily) : d.add(el.dataset.pickFamily);
      paintPickFamilies(layer);
    } else if (el.hasAttribute("data-pick-families-done")) {
      saveSession({ shareTo: [...layer._draft] });
      closeOverlays();
      ENTER.moment("moment", device.querySelector('[data-screen="moment"]'));
    } else if (el.hasAttribute("data-albums")) {
      openOverlay("albums", (l) => l.querySelectorAll("[data-album]").forEach((b) => b.setAttribute("aria-current", String(b.dataset.album === (loadSession().album || "Recents")))));
    } else if (el.dataset.album) {
      closeOverlays();
      const name = el.dataset.album;
      saveSession({ album: name });
      // Another album: the same demo photos in a different order.
      const k = name.length % PICKER_PHOTOS.length;
      PICKER_PHOTOS.push(...PICKER_PHOTOS.splice(0, k));
      buildPicker();
      device.querySelector("[data-picker-grid] .picker-camera").dataset.pickerCamera = "";
      paintPicker();
      device.querySelector('[data-screen="picker"] .album-pill').firstChild.textContent = name;
    } else if (el.hasAttribute("data-undo")) {
      undoEl.hidden = true;
      undoFn?.();
      undoFn = null;
    } else if (el.hasAttribute("data-picker-camera")) {
      saveSession({ cameraFor: "moment" });
      go("camera");
    } else if (el.hasAttribute("data-camera-close")) {
      const to = loadSession().cameraFor;
      saveSession({ cameraFor: null });
      go(to === "profile" ? "edit-profile" : "picker");
    } else if (el.hasAttribute("data-camera-flash")) {
      cam.flash = (cam.flash + 1) % FLASH.length;
      paintCamera();
    } else if (el.hasAttribute("data-camera-flip")) {
      cam.front = !cam.front;
      paintCamera();
    } else if (el.dataset.cameraMode) {
      if (cam.state === "live") { cam.mode = el.dataset.cameraMode; paintCamera(); }
    } else if (el.hasAttribute("data-shutter")) {
      if (cam.held === "stopped" || cam.held === true) { cam.held = false; return; }
      if (cam.state === "rec") stopRec();
      else if (cam.mode === "video") startRec();
      else takePhoto();
    } else if (el.hasAttribute("data-camera-retake")) {
      cam.state = "live";
      paintCamera();
    } else if (el.hasAttribute("data-camera-use")) {
      cameraDone();
    }
  }, true);
  // The camera tile on the picker (the grid is rebuilt when the album changes, so mark it each time).
  device.querySelector("[data-picker-grid] .picker-camera").removeAttribute("data-todo");
  device.querySelector("[data-picker-grid] .picker-camera").dataset.pickerCamera = "";
  const pickerBuild = buildPicker;
  buildPicker = () => { pickerBuild(); const c = device.querySelector("[data-picker-grid] .picker-camera"); c.removeAttribute("data-todo"); c.dataset.pickerCamera = ""; };
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && location.hash === "#camera") { e.stopPropagation(); device.querySelector("[data-camera-close]").click(); }
  }, true);

  /* ---------- Review links ---------- */

  PRESETS["p-rail-others"] = () => { PRESETS["p-two"](); return "home"; };
  PRESETS["p-edit"] = () => { PRESETS["p-own"](); saveSession({ editMoment: currentFamily().moments[0].id, editDraft: null }); return "edit-moment"; };
  PRESETS["p-share-three"] = () => {
    PRESETS["p-two"]();
    const list = families();
    list[0].plan = true;
    list.push({ id: "rose", name: "Aunty Rose’s", forWhom: "Rose", role: "member", pin: "551204", members: [{ first: "Rose", last: "Brown", rel: "Aunt", admin: true, moments: 5 }, { first: "Kev", last: "Brown", rel: "Uncle", moments: 2 }, { first: "Jo", last: "Brown", rel: "Cousin", moments: 1 }, { first: "Lee", last: "Brown", rel: "Cousin", moments: 0 }, { ...me(), rel: "Niece", isMe: true }], tvs: [{ name: "Rose’s TV", place: "Lounge", state: "on" }], moments: [] });
    saveFamilies(list, "johnsons");
    addMyMoment({ kind: "own", photos: ["birthday", "beach", "dog"], count: 3, meta: "Just now · 3 photos", caption: "Lily’s 6th birthday 🎂", sharedTo: ["johnsons", "nan"] });
    saveSession({ uploads: 3 });
    return "home";
  };
  PRESETS["p-save-later"] = () => { PRESETS["p-bulk"](); saveSession({ uploads: 3, picked: ["beach", "dog"], pickerFrom: "home" }); return "moment"; };
})();

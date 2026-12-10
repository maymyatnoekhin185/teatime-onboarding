// TeaTime — the rest of the tabs from the v2 Figma page (10 Dec): Edit profile, someone else's profile (and removing
// them), the waiting filter on Profile, Settings and everything behind it, the TVs list, Notifications options and
// press-and-hold, and Privacy choices. Figma sections PROFILE 14622:52084, SETTINGS 14622:52922,
// NOTIFICATIONS 14622:51863, PRIVACY CHOICES 14622:50926. Everything is a demo: nothing leaves the phone.
(() => {
  const icon = (name, cls = "") => `<span class="mask-icon ${cls}" style="--icon:url(assets/icon-${name}.svg)" aria-hidden="true"></span>`;
  const chevron = `<img src="assets/icon-chevron-right.svg" alt="" width="18" height="18">`;
  const back = (to, label = "Back") => `<button class="top-bar-back" type="button" ${to ? `data-go="${to}"` : "data-back-from"} aria-label="${label}"><img src="assets/icon-chevron-left.svg" alt="" width="24" height="24"></button>`;
  const glow = `<div class="glow top"><img src="assets/glow-top.svg" alt=""></div><div class="glow bottom"><img src="assets/glow-bottom.svg" alt=""></div>`;
  const screen = (id, title, body, { backTo = "", end = `<span class="top-bar-end"></span>`, foot = "", cls = "" } = {}) => `
    <section class="screen more-screen ${cls}" data-screen="${id}" hidden aria-labelledby="${id}-title">
      ${glow}
      <div class="content">
        <div class="top-bar">${back(backTo)}<h1 id="${id}-title" class="top-bar-title" tabindex="-1">${title}</h1>${end}</div>
        <div class="tab-body more-body">${body}</div>
        ${foot}
      </div>
    </section>`;
  const settings = () => ({ notif: {}, whoSees: "families", ...(loadSession().settings || {}) });
  const saveSettings = (patch) => saveSession({ settings: { ...settings(), ...patch } });
  const fullOf = (m) => `${m.first} ${m.last}`.trim();
  const firstTv = () => families().flatMap((f) => f.tvs).find((t) => t.state === "on") || families().flatMap((f) => f.tvs)[0];
  const tvOwner = () => { const t = firstTv(); return t && !unnamedTv(t) ? ownerOf(t.name) : "the TV"; };
  const email = () => settings().email || `${(me().first || "you").toLowerCase()}.${(me().last || "teatime").toLowerCase()}@gmail.com`;

  /* ---------- Markup ---------- */

  const NOTIF_ROWS = () => {
    const owner = tvOwner();
    const tvName = firstTv()?.name || "your TV";
    return [
      [`About ${tvName}`, [["seen", `${owner === "the TV" ? "The TV" : owner} has seen a moment`, "When a moment is played on the TV"], ["offline", "TV is offline", "If the TV has not connected for a day"], ["live", `${owner === "the TV" ? "Someone" : owner} is watching your photos`, "Live · once per watch, never at night"]]],
      ["About the family", [["shared", "New moment shared", "When someone in the family shares"], ["joined", "Someone joined", "When a new member joins with the PIN"], ["thanks", "Thanks and reactions", "When someone reacts to your moment"]]],
      ["About your plan", [["low", "Free moments running low", "Before you use your last free moment"], ["renew", "Renewal reminders", "A few days before your plan renews"]]],
    ];
  };

  const MARKUP = [
    // P9–P11 · Edit profile
    screen("edit-profile", "Edit profile", `
      <div class="edit-photo">
        <span class="edit-photo-avatar" data-edit-avatar></span>
        <button class="link-btn" type="button" data-photo-sheet>Change Photo</button>
      </div>
      <form id="edit-profile-form" class="stack-form" novalidate>
        <label class="field"><span class="field-label">Your name</span><input class="field-box is-glass" name="name" type="text" maxlength="40" autocomplete="name" autocapitalize="words" enterkeyhint="done"></label>
        <p class="hint">This is how your family sees you on moments and on the TV.</p>
        <p class="hint">Email and password are in Settings › Account settings.</p>
      </form>`, { end: `<button class="top-bar-action top-bar-end" type="submit" form="edit-profile-form" data-edit-save disabled>Save</button>` }),

    // O1–O10 · Someone else's profile
    `<section class="screen tab more-screen" data-screen="person" hidden aria-labelledby="person-title">
      ${glow}
      <div class="content">
        <div class="top-bar">${back("")}<h1 id="person-title" class="top-bar-title" tabindex="-1" data-person-title></h1>
          <button class="top-bar-icon top-bar-end" type="button" data-person-remove aria-label="Remove from the family" hidden>${icon("user-minus", "is-24")}</button>
          <span class="top-bar-end" data-person-spacer></span></div>
        <div class="tab-body tab-body-flush profile-body">
          <div class="profile-who">
            <span class="profile-ring"><span class="profile-avatar" data-person-avatar></span></span>
            <span class="profile-name-block"><span class="profile-name" data-person-name></span><span class="row-sub" data-person-since>Member since Mar 2026</span></span>
          </div>
          <div class="profile-section">
            <p class="section-head">Families you share <span class="count-pill" data-person-families-count>0</span></p>
            <div class="family-chips" data-person-families></div>
          </div>
          <div class="profile-section is-flush">
            <p class="section-head">Moments <span class="count-pill" data-person-moments-count>0</span></p>
            <div class="profile-grid" data-person-grid></div>
          </div>
        </div>
      </div>
      ${navMarkup()}
    </section>`,

    // S1 · Settings
    screen("settings", "Settings", `<div data-settings-list></div>
      <button class="list-row settings-logout" type="button" data-logout>${icon("log-out")}<span class="row-title is-danger">Log Out</span></button>`, { backTo: "profile" }),

    // S2 · Account settings
    screen("account", "Account settings", `<div data-account-list></div>
      <p class="list-label caps">Danger zone</p>
      <div class="group-card">
        <button class="group-row" type="button" data-delete-account><span class="settings-icon is-danger">${icon("trash-line")}</span><span class="row-text"><span class="row-title is-danger">Delete Account</span></span>${chevron}</button>
      </div>
      <p class="hint">Deleting your account does not delete the family group. Other members keep their moments.</p>`, { backTo: "settings" }),

    // S2a · Email address
    screen("email", "Email address", `
      <form id="email-form" class="stack-form" novalidate>
        <label class="field"><span class="field-label">Your email now</span><input class="field-box is-glass" name="now" type="email" readonly tabindex="-1"></label>
        <label class="field"><span class="field-label">New email</span><input class="field-box is-glass" name="next" type="email" autocomplete="email" inputmode="email" enterkeyhint="send" placeholder="name@example.com" data-autofocus></label>
        <p class="hint">We send a 6-digit code to the new address. Your old address keeps working until you confirm.</p>
      </form>`, { backTo: "account", foot: `<div class="actions"><button class="btn btn-primary" type="submit" form="email-form" disabled>Send Code</button></div>` }),

    // S2b · Enter the code
    screen("email-code", "Check your email", `
      <form id="email-code-form" class="stack-form" novalidate>
        <p class="body-small" data-email-sent></p>
        <label class="code-boxes"><span class="sr-only">6-digit code</span><input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" data-autofocus><span class="code-cells" aria-hidden="true">${"<span></span>".repeat(6)}</span></label>
        <p class="hint" data-resend>Resend the code in 0:42</p>
      </form>`, { backTo: "email", foot: `<div class="actions"><button class="btn btn-primary" type="submit" form="email-code-form" disabled>Confirm</button></div>` }),

    // S2c · Change password
    screen("password", "Change password", `
      <form id="password-form" class="stack-form" novalidate>
        <label class="field"><span class="field-label">Current password</span><input class="field-box is-glass" name="now" type="password" autocomplete="current-password" data-autofocus></label>
        <label class="field"><span class="field-label">New password</span><input class="field-box is-glass" name="next" type="password" autocomplete="new-password"></label>
        <p class="hint">At least 8 characters. A short phrase works well.</p>
        <label class="field"><span class="field-label">Repeat new password</span><input class="field-box is-glass" name="again" type="password" autocomplete="new-password"></label>
        <p class="hint is-error" data-password-error hidden>The new passwords don’t match yet.</p>
        <button class="link-btn align-start" type="button" data-forgot>Forgotten Your Password?</button>
      </form>`, { backTo: "account", foot: `<div class="actions"><button class="btn btn-primary" type="submit" form="password-form" disabled>Save Password</button></div>` }),

    // S2d · Who can see my moments
    screen("who-sees", "Who can see my moments", `
      <div class="group-card" role="radiogroup" aria-label="Who can see my moments" data-who-list></div>
      <p class="hint">This does not change moments you have already shared. It applies to new ones.</p>`, { backTo: "account" }),

    // S3 · Notifications
    screen("notif-settings", "Notifications", `<div data-notif-list></div>
      <p class="hint">You can also turn all TeaTime notifications off in your phone’s Settings.</p>`, { backTo: "settings" }),

    // S4 / S4a · Help us improve
    screen("feedback", "Help us improve", `
      <form id="feedback-form" class="stack-form" novalidate>
        <p class="lead">Tell us what to fix or add. We read every message.</p>
        <div class="chip-row" role="radiogroup" aria-label="What is it about?">
          <button class="pick-chip" type="button" role="radio" aria-checked="false" data-feedback-kind="broken">Something Is Broken</button>
          <button class="pick-chip" type="button" role="radio" aria-checked="true" data-feedback-kind="idea">An Idea</button>
          <button class="pick-chip" type="button" role="radio" aria-checked="false" data-feedback-kind="other">Other</button>
        </div>
        <textarea class="field-box is-glass feedback-text" name="text" rows="6" maxlength="1000" placeholder="It would be lovely if Mum’s TV could show the weather in the corner…" data-autofocus></textarea>
        <div class="group-card"><button class="group-row" type="button" data-attach-shot><span class="row-text"><span class="row-title" data-attach-title>Attach a Screenshot</span><span class="row-sub" data-attach-sub>Optional</span></span>${chevron}</button></div>
      </form>`, { backTo: "settings", foot: `<div class="actions"><button class="btn btn-primary" type="submit" form="feedback-form" disabled>Send Feedback</button><p class="hint center">Your email is included so we can reply.</p></div>` }),
    screen("feedback-sent", "Help us improve", `
      <div class="done-block">
        <span class="done-tick"><img src="assets/icon-check.svg" alt="" width="28" height="28"></span>
        <p class="done-title">Thanks, we’ve got it</p>
        <p class="body-small center" data-feedback-reply></p>
      </div>`, { backTo: "settings", foot: `<div class="actions"><button class="btn btn-primary" type="button" data-go="settings">Done</button></div>` }),

    // S5 · About TeaTime
    screen("about", "About TeaTime", `
      <div class="about-head"><img src="assets/tv-logo.svg" alt="" width="64" height="64"><p class="about-name">TeaTime</p><p class="row-sub">Version 1.0.0 (build 120)</p></div>
      <p class="list-label caps">Legal</p>
      <div class="group-card">
        ${["Privacy policy", "Terms of use", "Open-source licences"].map((t) => `<button class="group-row is-short" type="button" data-external="${t}"><span class="row-text"><span class="row-title">${t}</span></span>${icon("external-link")}</button>`).join("")}
      </div>
      <p class="list-label caps">More</p>
      <div class="group-card">
        <button class="group-row" type="button" data-rate><span class="row-text"><span class="row-title">Rate TeaTime</span><span class="row-sub">On the App Store or Google Play</span></span>${chevron}</button>
        <button class="group-row is-short" type="button" data-share-app><span class="row-text"><span class="row-title">Share TeaTime with a Friend</span></span>${chevron}</button>
      </div>
      <p class="hint">Made with care in Australia. © 2026 TeaTime.</p>`, { backTo: "settings" }),

    // TV1–TV5 · Settings › TVs
    screen("tvs", "TVs", `<div data-tvs-list></div>
      <p class="hint">A TV shows moments from every group it is connected to. Tap a TV to rename or unpair it.</p>`, { backTo: "settings" }),

    // PV1–PV3 · Your privacy choices
    `<section class="screen more-screen" data-screen="privacy" hidden aria-labelledby="privacy-title">
      ${glow}
      <div class="content">
        <div class="body privacy-body">
          <span class="privacy-badge">${icon("shield", "is-28")}</span>
          <h1 id="privacy-title" class="title1" tabindex="-1">Your privacy choices</h1>
          <p class="body-small">Help us improve TeaTime by sharing anonymous usage and crash data. Choose what you’re happy to share. You can change this any time in Settings › Account settings.</p>
          <div class="group-card">
            <label class="group-row"><span class="row-text"><span class="row-title">Analytics</span><span class="row-sub">How you use TeaTime, so we can improve it</span></span><input class="switch" type="checkbox" role="switch" data-privacy="analytics"></label>
            <label class="group-row"><span class="row-text"><span class="row-title">Crash reports</span><span class="row-sub">When something goes wrong, so we can fix it</span></span><input class="switch" type="checkbox" role="switch" data-privacy="crash"></label>
          </div>
          <p class="hint">This data is anonymous and never includes your photos, videos or messages.</p>
        </div>
        <div class="actions">
          <button class="btn btn-tertiary" type="button" data-privacy-off>Turn Off Both</button>
          <button class="btn btn-primary" type="button" data-privacy-save>Save and Continue</button>
        </div>
      </div>
    </section>`,

    // Sheets: change photo (P11), remove from which families (O6b), a TV's options (TV2), notifications ⋯ (NT2), press and hold (NT9)
    `<div class="sheet-overlay" data-overlay="photo" hidden>
      <div class="connect-dim" data-overlay-close></div>
      <div class="option-sheet confirm-sheet" role="dialog" aria-modal="true" aria-labelledby="photo-sheet-title">
        <span class="connect-grabber" aria-hidden="true"></span>
        <h2 id="photo-sheet-title" class="confirm-title">Change your photo</h2>
        <p class="body-small">Your family sees this next to every moment you share.</p>
        <button class="option-row" type="button" data-photo-pick="camera">${icon("camera")}Take a Photo</button>
        <button class="option-row" type="button" data-photo-pick="library">${icon("image")}Choose from Library</button>
        <button class="option-row is-danger" type="button" data-photo-pick="none" data-photo-remove>${icon("trash-line", "is-danger")}Remove Photo</button>
        <button class="btn btn-tertiary" type="button" data-overlay-close>Cancel</button>
      </div>
    </div>
    <div class="sheet-overlay" data-overlay="remove-pick" hidden>
      <div class="connect-dim" data-overlay-close></div>
      <div class="option-sheet confirm-sheet" role="dialog" aria-modal="true" aria-labelledby="remove-pick-title">
        <span class="connect-grabber" aria-hidden="true"></span>
        <h2 id="remove-pick-title" class="confirm-title" data-remove-title></h2>
        <p class="body-small" data-remove-sub></p>
        <div class="group-card pick-card" data-remove-list></div>
        <button class="btn btn-danger" type="button" data-remove-confirm></button>
        <button class="btn btn-tertiary" type="button" data-overlay-close data-remove-keep></button>
      </div>
    </div>
    <div class="sheet-overlay" data-overlay="tv-options" hidden>
      <div class="connect-dim" data-overlay-close></div>
      <div class="option-sheet confirm-sheet" role="dialog" aria-modal="true" aria-labelledby="tv-options-title">
        <span class="connect-grabber" aria-hidden="true"></span>
        <div class="sheet-head-row"><span class="row-icon is-glass"><img src="assets/icon-tv.svg" alt="" width="20" height="20"></span><span class="row-text"><span id="tv-options-title" class="row-title" data-tvopt-name></span><span class="row-sub" data-tvopt-sub></span></span></div>
        <button class="option-row" type="button" data-tvopt="rename">${icon("pencil-dark", "is-light")}Rename This TV</button>
        <button class="option-row is-danger" type="button" data-tvopt="unpair">${icon("x-line", "is-danger")}Unpair This TV</button>
        <p class="hint">Unpairing shows the code on the TV again. Moments already on the TV stop playing.</p>
      </div>
    </div>
    <div class="sheet-overlay" data-overlay="notes-more" hidden>
      <div class="connect-dim" data-overlay-close></div>
      <div class="option-sheet" role="dialog" aria-modal="true" aria-label="Notification options">
        <span class="connect-grabber" aria-hidden="true"></span>
        <button class="option-row" type="button" data-notes-act="read">${icon("circle-check")}Mark All as Read</button>
        <button class="option-row" type="button" data-notes-act="clear">${icon("trash-line")}Clear All</button>
        <button class="option-row" type="button" data-notes-act="settings">${icon("settings")}Notification Settings</button>
      </div>
    </div>
    <div class="sheet-overlay" data-overlay="note-hold" hidden>
      <div class="connect-dim" data-overlay-close></div>
      <div class="option-sheet" role="dialog" aria-modal="true" aria-label="Options for this notification">
        <span class="connect-grabber" aria-hidden="true"></span>
        <div class="note-preview" data-note-preview></div>
        <button class="option-row" type="button" data-note-act="read">${icon("circle-check")}Mark as Read</button>
        <button class="option-row" type="button" data-note-act="open">${icon("chevron-right")}<span data-note-open>Open the Moment</span></button>
        <button class="option-row is-danger" type="button" data-note-act="delete">${icon("trash-line", "is-danger")}Delete This Notification</button>
      </div>
    </div>`,
  ];
  device.querySelector(".toast").insertAdjacentHTML("beforebegin", MARKUP.join(""));
  ROUTES.push("edit-profile", "person", "settings", "account", "email", "email-code", "password", "who-sees", "notif-settings", "feedback", "feedback-sent", "about", "tvs", "privacy");

  /* ---------- Profile: avatar, the waiting filter, Settings from the gear ---------- */

  function myPhoto() {
    const s = loadSession();
    const p = s.photo || (s.provider ? "provider" : "none");
    return p === "none" ? null : p === "library" ? "assets/photo-roses.png" : p === "camera" ? "assets/hero-photo.png" : "assets/avatar-me.png";
  }
  window.myAvatarMarkup = (cls = "avatar-disc-lg") => myPhoto() ? `<img src="${myPhoto()}" alt="">` : `<span class="avatar-disc ${cls}" style="background:${tintFor(me().first)}">${escapeHtml((me().first[0] || "?").toUpperCase())}</span>`;

  const profileEnter = ENTER.profile;
  ENTER.profile = (route, scr) => {
    profileEnter(route, scr);
    const s = loadSession();
    scr.querySelector("[data-profile-avatar]").innerHTML = myAvatarMarkup();
    scr.querySelector(".edit-badge").removeAttribute("data-todo");
    scr.querySelector(".edit-badge").dataset.editFrom = "profile";
    scr.querySelector(".edit-badge").setAttribute("aria-label", "Edit profile");
    const gear = scr.querySelector('[aria-label="Settings"]');
    gear.removeAttribute("data-todo");
    gear.dataset.go = "settings";
    // Waiting moments (locked from the 4th upload): a hint under Moments; tapping it shows only those (P6), Send Now opens the plan.
    const mine = families().flatMap((f) => f.moments.filter(isMineMoment));
    const waiting = mine.filter((m) => m.locked);
    let hint = scr.querySelector("[data-waiting-hint]");
    if (!hint) {
      scr.querySelector("[data-profile-grid]").insertAdjacentHTML("beforebegin", `<div class="waiting-hint" data-waiting-hint></div>`);
      hint = scr.querySelector("[data-waiting-hint]");
    }
    const filter = s.profileFilter === "waiting" && waiting.length;
    hint.hidden = !waiting.length;
    if (waiting.length) {
      const all = waiting.length === mine.length;
      hint.innerHTML = filter
        ? `<button class="filter-chip" type="button" data-waiting-filter aria-pressed="true">${icon("hourglass")}Only moments waiting to send<span class="filter-x" aria-hidden="true">×</span></button>`
        : `<button class="waiting-text" type="button" data-waiting-filter>${icon("hourglass")}${all ? (waiting.length === 1 ? "Your moment is waiting to send" : `All ${waiting.length} of your moments are waiting to send`) : `${waiting.length === 1 ? "1 moment" : `${waiting.length} moments`} waiting until the family subscribes`}</button><button class="link-btn" type="button" data-unlock>Send Now</button>`;
    }
    if (filter) {
      const photos = waiting.flatMap((m) => cycle(m.photos, Math.min(m.count || m.photos.length, 9)));
      scr.querySelector("[data-profile-moments-count]").textContent = waiting.length;
      scr.querySelector("[data-profile-grid]").innerHTML = photos.slice(0, 9).map((p) => `<button class="grid-locked" type="button" data-unlock aria-label="Waiting photo. Send now"><img src="${photoSrc(p)}" alt=""><span class="lock-icon is-small" aria-hidden="true"></span></button>`).join("");
    }
    // No family yet (P4): the families row says so and offers Add; the moments box asks them to join first.
    if (!families().length) {
      scr.querySelector("[data-profile-families]").innerHTML = `<button class="list-row" type="button" data-go="families-add"><span class="row-text"><span class="row-title">No family yet</span><span class="row-sub">Create one or join with a PIN</span></span><span class="link-btn">Add</span></button>`;
      scr.querySelector("[data-profile-grid]").innerHTML = `<div class="moments-empty"><p class="row-title">Nothing here yet</p><p>Join a family first, then every moment you share lands here.</p><button class="btn btn-white" type="button" data-go="families-add">Create or Join a Family</button></div>`;
    } else if (!mine.length) {
      scr.querySelector("[data-profile-grid]").innerHTML = `<div class="moments-empty"><p class="row-title">No moments yet</p><p>Share a photo or video and it plays on the family TV.</p><button class="btn btn-white" type="button" data-picker>Share a Moment</button></div>`;
    }
  };

  /* ---------- Edit profile (P9–P11) ---------- */

  ENTER["edit-profile"] = (_, scr) => {
    const s = loadSession();
    if (!/^(profile|settings)$/.test(s.editFrom || "")) saveSession({ editFrom: "profile" });
    scr.querySelector(".top-bar-back").dataset.go = loadSession().editFrom;
    const form = scr.querySelector("form");
    form.name.value = meName();
    form.dataset.original = meName() + "|" + (s.photo || "");
    scr.querySelector("[data-edit-avatar]").innerHTML = myAvatarMarkup("avatar-disc-96");
    scr.querySelector("[data-edit-save]").disabled = true;
    saveSession({ photoDraft: null });
  };
  const editForm = document.getElementById("edit-profile-form");
  const paintEditSave = () => {
    const d = loadSession().photoDraft;
    const changed = editForm.name.value.trim() !== meName() || (d != null && d !== (loadSession().photo || ""));
    device.querySelector("[data-edit-save]").disabled = !changed || !editForm.name.value.trim();
  };
  editForm.addEventListener("input", paintEditSave);
  editForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = editForm.name.value.trim().replace(/\s+/g, " ");
    if (!name) return editForm.name.focus();
    const [first, ...rest] = name.split(" ");
    const d = loadSession().photoDraft;
    saveSession({ first, last: rest.join(" "), ...(d != null ? { photo: d } : {}), photoDraft: null });
    // The family lists show the new name too.
    saveFamilies(families().map((f) => ({ ...f, members: f.members.map((m) => (m.isMe ? { ...m, first, last: rest.join(" ") } : m)) })), loadSession().familyId);
    go(loadSession().editFrom || "profile");
    toast("Profile updated");
  });

  /* ---------- Someone else's profile (O1–O10) ---------- */

  const sharedWith = (full) => families().filter((f) => f.members.some((m) => !m.isMe && fullOf(m) === full));
  const memberOf = (f, full) => f.members.find((m) => fullOf(m) === full);
  // Families you run where they're not an admin: the ones you can remove them from.
  const removable = (full) => sharedWith(full).filter((f) => f.role === "admin" && !memberOf(f, full).admin);

  ENTER.person = (_, scr) => {
    const s = loadSession();
    const full = s.personView;
    const fams = sharedWith(full || "");
    if (!full || !fams.length) return go("families", { replace: true });
    const first = full.split(" ")[0];
    const m = memberOf(fams[0], full);
    scr.querySelector(".top-bar-back").dataset.go = s.personFrom || "family";
    scr.querySelector("[data-person-title]").textContent = full;
    scr.querySelector("[data-person-name]").textContent = full;
    scr.querySelector("[data-person-since]").textContent = s.netFail === "person" ? "" : "Member since Mar 2026";
    scr.querySelector("[data-person-avatar]").innerHTML = `<span class="avatar-disc avatar-disc-lg" style="background:${tintFor(m.first)}">${escapeHtml(m.first[0])}</span>`;
    const canRemove = removable(full).length > 0;
    scr.querySelector("[data-person-remove]").hidden = !canRemove;
    scr.querySelector("[data-person-remove]").setAttribute("aria-label", `Remove ${first}`);
    scr.querySelector("[data-person-spacer]").hidden = canRemove;
    scr.querySelector("[data-person-families-count]").textContent = fams.length;
    scr.querySelector("[data-person-families]").innerHTML = fams.map((f) => `
      <button class="family-chip" type="button" data-open-family="${f.id}">
        <span class="family-chip-disc" style="background:${tintFor(f.name)}">${familyInitial(f)}</span>
        <span class="family-chip-text"><span>${escapeHtml(f.name)}</span><small>${memberOf(f, full).admin ? "Admin" : "Member"}</small></span>
      </button>`).join("");
    // Their moments in the families you share (the feed's, then made-up ones up to their count).
    const own = fams.flatMap((f) => f.moments.filter((x) => x.author === full));
    const count = Math.max(own.length, ...fams.map((f) => memberOf(f, full).moments || 0));
    const photos = own.flatMap((x) => x.photos).concat(cycle(PHOTO_SET.slice().reverse(), 9)).slice(0, Math.min(9, count));
    scr.querySelector("[data-person-moments-count]").textContent = count;
    const grid = scr.querySelector("[data-person-grid]");
    grid.innerHTML = s.netFail === "person"
      ? `<div class="moments-empty"><p class="row-title">We could not load ${first}’s moments</p><p>Check your connection and try again. Nothing has been lost.</p><button class="btn btn-white" type="button" data-retry="person">Try Again</button></div>`
      : count
        ? photos.map((p) => `<img src="${photoSrc(p)}" alt="" loading="lazy" decoding="async">`).join("")
        : `<div class="moments-empty"><p class="row-title">No moments from ${escapeHtml(first)} yet</p><p>When ${escapeHtml(first)} shares a photo or video, it shows here and on the family TV.</p></div>`;
    paintNav(scr, "");
  };

  let removeDraft = new Set();
  function startRemove(full) {
    const first = full.split(" ")[0];
    const fams = removable(full);
    if (fams.length === 1) {
      const f = fams[0];
      return confirmSheet({
        title: `Remove ${first} from ${f.name}?`, body: `${first} stops seeing its moments and TV. You can invite ${first} back any time.`,
        action: `Remove ${first}`, cancel: `Keep ${first}`, danger: true, onConfirm: () => removeFrom(full, [f.id]),
      });
    }
    removeDraft = new Set(fams.map((f) => f.id));
    openOverlay("remove-pick", (layer) => {
      layer.dataset.person = full;
      layer.querySelector("[data-remove-title]").textContent = `Remove ${first} from which families?`;
      layer.querySelector("[data-remove-sub]").textContent = `Tick one or more. ${first} stays in the rest.`;
      layer.querySelector("[data-remove-keep]").textContent = `Keep ${first}`;
      paintRemove(layer);
    });
  }
  function paintRemove(layer) {
    const full = layer.dataset.person;
    const first = full.split(" ")[0];
    const fams = removable(full);
    layer.querySelector("[data-remove-list]").innerHTML = fams.map((f) => `
      <button class="group-row" type="button" role="checkbox" aria-checked="${removeDraft.has(f.id)}" data-remove-fam="${f.id}">
        <span class="member-disc" style="background:${tintFor(f.name)}">${familyInitial(f)}</span>
        <span class="row-text"><span class="row-title">${escapeHtml(f.name)}</span><span class="row-sub">${plural(f.members.length, "member")}</span></span>
        <span class="check-box" aria-hidden="true"></span>
      </button>`).join("");
    const n = removeDraft.size;
    const btn = layer.querySelector("[data-remove-confirm]");
    btn.disabled = !n;
    btn.textContent = !n ? "Tick a Family" : n === 1 ? `Remove ${first} from ${fams.find((f) => removeDraft.has(f.id)).name}` : `Remove ${first} from ${n} Families`;
  }
  function removeFrom(full, ids) {
    const first = full.split(" ")[0];
    const names = [];
    ids.forEach((id) => updateFamily(id, (f) => { names.push(f.name); return { members: f.members.filter((m) => fullOf(m) !== full) }; }));
    saveSession({ familyView: ids[0] });
    go("family");
    toast(ids.length === 1 ? `${first} removed from ${names[0]}` : `${first} removed from ${ids.length} families`);
  }

  /* ---------- Settings (S1) ---------- */

  const row = ({ ic, title, sub, attrs, danger }) => `
    <button class="group-row" type="button" ${attrs}>
      <span class="settings-icon${danger ? " is-danger" : ""}">${icon(ic)}</span>
      <span class="row-text"><span class="row-title${danger ? " is-danger" : ""}">${title}</span>${sub ? `<span class="row-sub">${sub}</span>` : ""}</span>${chevron}
    </button>`;
  const group = (label, rows) => `<p class="list-label caps">${label}</p><div class="group-card">${rows.join("")}</div>`;

  ENTER.settings = (_, scr) => {
    const s = loadSession();
    const list = families();
    const care = list.find((f) => f.community);
    const tv = firstTv();
    const n = settings().notif;
    const onKinds = [n.shared !== false && "new moments", n.seen !== false && "seen on TV"].filter(Boolean);
    const locked = lockedCount();
    const plan = care ? `Included · ${care.community} pays`
      : s.subscribed ? "Monthly $19.99 · renews 12 Jan"
      : locked ? `No plan · ${plural(locked, "moment")} waiting to send`
      : `Free · ${plural(freeUploadsLeft(), "free upload")} left`;
    const family = care
      ? [row({ ic: "tv-line2", title: care.tvs[0]?.name || `${possessiveName(care.forWhom)} room TV`, sub: `Paired by ${care.community} staff`, attrs: `data-open-family="${care.id}"` }),
        row({ ic: "users-line", title: `${possessiveName(care.forWhom)} care community`, sub: `${care.community} · ${plural(care.members.length, "member")}`, attrs: `data-open-family="${care.id}"` })]
      : [row({ ic: "tv-line2", title: "Connect to TV", sub: tv ? `${tv.name} · ${tv.state === "on" ? "connected" : tv.state === "waiting" ? "waiting for the code" : "off"}` : "No TV yet · takes about 5 minutes", attrs: tv ? `data-go="tvs"` : `data-settings-connect` }),
        row({ ic: "users-line", title: "My families", sub: list.length ? list.map((f) => escapeHtml(f.name)).join(" · ") : "Not in a family yet · create or join", attrs: `data-go="families"` })];
    family.push(row({ ic: "bell-line", title: "Notifications", sub: onKinds.length ? `On · ${onKinds.join(", ")}` : "Off", attrs: `data-go="notif-settings"` }));
    scr.querySelector("[data-settings-list]").innerHTML =
      group("Family &amp; TV", family)
      + group("Account", [
        row({ ic: "user", title: "Edit profile", sub: "Name and photo", attrs: `data-edit-from="settings"` }),
        row({ ic: "lock-line", title: "Account settings", sub: "Email, password, delete account", attrs: `data-go="account"` }),
        row({ ic: "credit-card", title: "Subscription", sub: plan, attrs: care ? `data-plan-included` : `data-unlock` }),
      ])
      + group("Support", [
        row({ ic: "feedback", title: "Help us improve", sub: "Tell us what to fix or add", attrs: `data-go="feedback"` }),
        row({ ic: "info", title: "About TeaTime", sub: "Version 1.0.0 · privacy · terms", attrs: `data-go="about"` }),
      ]);
  };
  const possessiveName = (n) => (n ? `${n}’s` : "Their");

  /* ---------- Account settings (S2, S2a–S2d, S2g) and privacy row ---------- */

  const WHO = [["families", "Only my families", "Everyone in a family you belong to"], ["carers", "My families and their carers", "Care staff in the community can see them too"], ["me", "Only me", "Nothing is shared until you change this"]];
  ENTER.account = (_, scr) => {
    const st = settings();
    const pv = st.privacy || { analytics: true, crash: true };
    const pvSub = pv.analytics && pv.crash ? "Sharing analytics and crash reports" : pv.analytics || pv.crash ? `Sharing ${pv.analytics ? "analytics" : "crash reports"} only` : "Not sharing";
    scr.querySelector("[data-account-list]").innerHTML =
      group("Sign-in", [
        row({ ic: "mail", title: "Email address", sub: escapeHtml(email()), attrs: `data-go="email"` }),
        row({ ic: "key", title: "Change password", sub: st.pwChanged ? "Changed just now" : "Last changed 3 months ago", attrs: `data-go="password"` }),
      ])
      + group("Privacy", [
        row({ ic: "shield", title: "Who can see my moments", sub: WHO.find((w) => w[0] === st.whoSees)[1], attrs: `data-go="who-sees"` }),
        row({ ic: "activity", title: "Analytics and crash reports", sub: pvSub, attrs: `data-privacy-open` }),
      ]);
  };

  ENTER.email = (_, scr) => {
    const form = scr.querySelector("form");
    form.now.value = email();
    form.next.value = loadSession().emailDraft || "";
    scr.querySelector('[form="email-form"]').disabled = !/^\S+@\S+\.\S+$/.test(form.next.value);
  };
  const emailForm = document.getElementById("email-form");
  emailForm.addEventListener("input", () => {
    saveSession({ emailDraft: emailForm.next.value.trim() });
    device.querySelector('[form="email-form"]').disabled = !/^\S+@\S+\.\S+$/.test(emailForm.next.value.trim()) || emailForm.next.value.trim() === email();
  });
  emailForm.addEventListener("submit", (e) => { e.preventDefault(); if (!device.querySelector('[form="email-form"]').disabled) go("email-code"); });

  let resendTimer = null;
  ENTER["email-code"] = (_, scr) => {
    const form = scr.querySelector("form");
    scr.querySelector("[data-email-sent]").textContent = `We sent a 6-digit code to ${loadSession().emailDraft || "your new address"}`;
    form.code.value = "";
    paintCode(form);
    let left = 42;
    const p = scr.querySelector("[data-resend]");
    clearInterval(resendTimer);
    const tick = () => {
      if (left <= 0) { clearInterval(resendTimer); p.innerHTML = `<button class="link-btn" type="button" data-resend-now>Resend the Code</button>`; return; }
      p.textContent = `Resend the code in 0:${String(left).padStart(2, "0")}`;
      left -= 1;
    };
    tick();
    resendTimer = setInterval(tick, 1000);
    timers.push(resendTimer);
  };
  const codeForm = document.getElementById("email-code-form");
  function paintCode(form) {
    form.code.value = form.code.value.replace(/\D/g, "").slice(0, 6);
    form.querySelectorAll(".code-cells span").forEach((c, i) => { c.textContent = form.code.value[i] || ""; c.classList.toggle("is-next", i === form.code.value.length); });
    device.querySelector('[form="email-code-form"]').disabled = form.code.value.length < 6;
  }
  codeForm.addEventListener("input", () => paintCode(codeForm));
  codeForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (codeForm.code.value.length < 6) return;
    saveSettings({ email: loadSession().emailDraft });
    saveSession({ emailDraft: null });
    go("account");
    toast("Email updated");
  });

  ENTER.password = (_, scr) => { const f = scr.querySelector("form"); f.reset(); paintPassword(); };
  const pwForm = document.getElementById("password-form");
  function paintPassword() {
    const { now, next, again } = pwForm;
    const mismatch = again.value && next.value !== again.value;
    device.querySelector("[data-password-error]").hidden = !mismatch;
    device.querySelector('[form="password-form"]').disabled = !now.value || next.value.length < 8 || next.value !== again.value;
  }
  pwForm.addEventListener("input", paintPassword);
  pwForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (device.querySelector('[form="password-form"]').disabled) return;
    saveSettings({ pwChanged: true });
    go("account");
    toast("Password changed");
  });

  ENTER["who-sees"] = (_, scr) => {
    const now = settings().whoSees;
    scr.querySelector("[data-who-list]").innerHTML = WHO.map(([id, t, sub]) => `
      <button class="group-row" type="button" role="radio" aria-checked="${id === now}" data-who="${id}">
        <span class="row-text"><span class="row-title">${t}</span><span class="row-sub">${sub}</span></span><span class="radio-dot" aria-hidden="true"></span>
      </button>`).join("");
  };

  /* ---------- Notifications settings (S3) ---------- */

  ENTER["notif-settings"] = (_, scr) => {
    const n = settings().notif;
    scr.querySelector("[data-notif-list]").innerHTML = NOTIF_ROWS().map(([label, rows]) => group(escapeHtml(label), rows.map(([id, t, sub]) => `
      <label class="group-row"><span class="row-text"><span class="row-title">${escapeHtml(t)}</span><span class="row-sub">${sub}</span></span>
        <input class="switch" type="checkbox" role="switch" data-notif="${id}" ${n[id] === false || (n[id] == null && id === "thanks" && false) ? "" : "checked"}></label>`))).join("");
  };
  device.addEventListener("change", (e) => {
    const t = e.target;
    if (t.dataset.notif) saveSettings({ notif: { ...settings().notif, [t.dataset.notif]: t.checked } });
    if (t.dataset.privacy) paintPrivacy();
  });

  /* ---------- Help us improve (S4, S4a) ---------- */

  ENTER.feedback = (_, scr) => {
    const f = scr.querySelector("form");
    f.text.value = loadSession().feedbackDraft || "";
    scr.querySelector('[form="feedback-form"]').disabled = !f.text.value.trim();
    paintAttach();
  };
  const fbForm = document.getElementById("feedback-form");
  fbForm.addEventListener("input", () => {
    saveSession({ feedbackDraft: fbForm.text.value });
    device.querySelector('[form="feedback-form"]').disabled = !fbForm.text.value.trim();
  });
  fbForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!fbForm.text.value.trim()) return;
    saveSession({ feedbackDraft: "", feedbackShot: false });
    go("feedback-sent");
  });
  function paintAttach() {
    const on = !!loadSession().feedbackShot;
    device.querySelector("[data-attach-title]").textContent = on ? "1 Screenshot Attached" : "Attach a Screenshot";
    device.querySelector("[data-attach-sub]").textContent = on ? "Tap to remove it" : "Optional";
  }
  ENTER["feedback-sent"] = (_, scr) => {
    scr.querySelector("[data-feedback-reply]").textContent = `A real person reads every message. If we need more, we’ll reply to ${email()}.`;
  };

  /* ---------- TVs (TV1–TV5) ---------- */

  ENTER.tvs = (_, scr) => {
    const list = families().filter((f) => !f.community || f.role === "admin");
    // Only an admin changes a family’s TVs; in other families the rows just show the state.
    scr.querySelector("[data-tvs-list]").innerHTML = list.map((f) => `
      <p class="list-label caps">${escapeHtml(f.name)}</p>
      <div class="group-card">
        ${f.tvs.map((t, i) => `
          <button class="group-row" type="button" ${f.role === "admin" ? `data-tv-open="${f.id}:${i}"` : `data-tv-admin="${escapeHtml(f.members.find((m) => m.admin)?.first || "an admin")}"`}>
            <span class="row-icon is-glass"><img src="assets/icon-tv.svg" alt="" width="20" height="20"></span>
            <span class="row-text"><span class="row-title">${escapeHtml(t.name)}</span><span class="row-sub">${escapeHtml(tvLine(t))}</span></span>
            <span class="state-pill ${t.state === "on" ? "is-on" : "is-waiting"}">${t.state === "on" ? "On" : t.state === "waiting" ? "Waiting" : "Off"}</span>
          </button>`).join("")}
        ${f.role === "admin" ? `<button class="group-row group-add" type="button" data-connect-family="${f.id}">
          <span class="row-icon is-add"><img src="assets/icon-plus.svg" alt="" width="18" height="18"></span>
          <span class="row-text"><span class="row-title">${f.tvs.length ? "Add Another TV" : "Connect a TV"}</span></span>
        </button>` : ""}
      </div>`).join("");
  };
  const tvLine = (t) => t.state === "on" ? `${t.place || "Lounge room"} · playing now` : t.state === "waiting" ? "Waiting for the code" : "Not on TeaTime right now";
  let tvPick = null;
  function openTvOptions(famId, i) {
    const f = families().find((x) => x.id === famId);
    const t = f?.tvs[i];
    if (!t) return;
    tvPick = { famId, i };
    openOverlay("tv-options", (layer) => {
      layer.querySelector("[data-tvopt-name]").textContent = t.name;
      layer.querySelector("[data-tvopt-sub]").textContent = tvLine(t);
    });
  }
  // Renaming from the TVs list: the family screen's own sheet, then back to the list.
  const nameForm = document.getElementById("name-tv-form");
  nameForm.addEventListener("submit", () => { if (location.hash === "#tvs") setTimeout(() => ENTER.tvs("tvs", device.querySelector('[data-screen="tvs"]')), 0); });

  /* ---------- Notifications: ⋯ options (NT2), Clear all (NT5), press and hold (NT9) ---------- */

  const notesEnter = ENTER.notifications;
  ENTER.notifications = (route, scr) => {
    notesEnter(route, scr);
    const dots = scr.querySelector("[data-mark-read]");
    if (dots) { dots.removeAttribute("data-mark-read"); dots.dataset.notesMore = ""; dots.setAttribute("aria-label", "Notification options"); }
  };
  let holdTimer = null, held = false;
  device.addEventListener("pointerdown", (e) => {
    const r = e.target.closest('[data-screen="notifications"] .note-row');
    if (!r) return;
    held = false;
    clearTimeout(holdTimer);
    holdTimer = setTimeout(() => { held = true; openNoteHold(r.dataset.event); }, 520);
  });
  ["pointerup", "pointerleave", "pointercancel", "pointermove"].forEach((t) => device.addEventListener(t, (e) => { if (t !== "pointermove" || Math.abs(e.movementY) > 4) clearTimeout(holdTimer); }));
  device.addEventListener("contextmenu", (e) => { const r = e.target.closest('[data-screen="notifications"] .note-row'); if (r) { e.preventDefault(); clearTimeout(holdTimer); openNoteHold(r.dataset.event); } });
  // A hold isn't also a tap.
  document.addEventListener("click", (e) => { if (held && e.target.closest(".note-row")) { held = false; e.stopPropagation(); e.preventDefault(); } }, true);

  let notePick = null;
  function openNoteHold(id) {
    const ev = (loadSession().events || []).find((x) => x.id === id);
    if (!ev) return;
    notePick = id;
    const row = device.querySelector(`.note-row[data-event="${id}"]`);
    openOverlay("note-hold", (layer) => {
      layer.querySelector("[data-note-preview]").innerHTML = row ? row.outerHTML.replace(/data-(go|unlock)="?[^"\s>]*"?/g, "") : "";
      layer.querySelector('[data-note-act="read"]').hidden = !ev.unread;
      layer.querySelector('[data-note-act="open"]').hidden = !ev.go && ev.kind !== "person";
      layer.querySelector("[data-note-open]").textContent = ev.go === "f4" ? "See Plans" : ev.go === "people" ? "Name Them" : ev.kind === "tv" ? "Open the TV" : "Open the Moment";
    });
  }

  /* ---------- Privacy choices (PV1–PV3): once, on the way to the first Home of a new account ---------- */

  function paintPrivacy() {
    const scr = device.querySelector('[data-screen="privacy"]');
    const a = scr.querySelector('[data-privacy="analytics"]').checked;
    const c = scr.querySelector('[data-privacy="crash"]').checked;
    scr.querySelector("[data-privacy-off]").hidden = !a && !c;
    scr.querySelector("[data-privacy-save]").textContent = a || c ? "Save and Continue" : "Continue Without Sharing";
  }
  ENTER.privacy = (_, scr) => {
    const pv = settings().privacy || { analytics: true, crash: true };
    scr.querySelector('[data-privacy="analytics"]').checked = pv.analytics;
    scr.querySelector('[data-privacy="crash"]').checked = pv.crash;
    paintPrivacy();
  };
  const homeEnter = ENTER.home;
  ENTER.home = (route, scr) => {
    const s = loadSession();
    if (s.newAccount && !s.privacyAsked && route === "home") { saveSession({ privacyNext: "home" }); return go("privacy", { replace: true }); }
    homeEnter(route, scr);
  };
  // A new account (signing in starts one): privacy choices come before its first Home.
  const baseNewAccount = startNewAccount;
  startNewAccount = (...a) => { const r = baseNewAccount(...a); saveSession({ newAccount: true, privacyAsked: false }); return r; };

  // Any route change closes a sheet that was open (Back, a menu link, a review link).
  window.addEventListener("hashchange", () => closeOverlays());

  /* ---------- Clicks ---------- */

  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-photo-sheet], [data-photo-pick], [data-person], [data-person-remove], [data-remove-fam], [data-remove-confirm], [data-waiting-filter], [data-logout], [data-delete-account], [data-edit-from], [data-settings-connect], [data-plan-included], [data-who], [data-feedback-kind], [data-attach-shot], [data-external], [data-rate], [data-share-app], [data-tv-open], [data-tv-admin], [data-tvopt], [data-notes-more], [data-notes-act], [data-note-act], [data-privacy-off], [data-privacy-save], [data-privacy-open], [data-forgot], [data-resend-now], [data-retry]");
    if (!el) return;
    e.stopPropagation();
    if (el.hasAttribute("data-photo-sheet")) {
      openOverlay("photo", (l) => { l.querySelector("[data-photo-remove]").hidden = !myPhotoDraft(); });
    } else if (el.dataset.photoPick) {
      closeOverlays();
      const pick = el.dataset.photoPick;
      if (pick === "camera") { saveSession({ cameraFor: "profile" }); return go("camera"); }
      setPhotoDraft(pick);
    } else if (el.dataset.person !== undefined) {
      if (el.hasAttribute("data-person-me") || el.dataset.person === meName()) return go("profile");
      saveSession({ personView: el.dataset.person, personFrom: location.hash.slice(1) || "home", netFail: null });
      closeOverlays();
      go("person");
    } else if (el.hasAttribute("data-person-remove")) {
      startRemove(loadSession().personView);
    } else if (el.dataset.removeFam) {
      const id = el.dataset.removeFam;
      removeDraft.has(id) ? removeDraft.delete(id) : removeDraft.add(id);
      paintRemove(el.closest("[data-overlay]"));
    } else if (el.hasAttribute("data-remove-confirm")) {
      const full = el.closest("[data-overlay]").dataset.person;
      closeOverlays();
      removeFrom(full, [...removeDraft]);
    } else if (el.hasAttribute("data-waiting-filter")) {
      saveSession({ profileFilter: loadSession().profileFilter === "waiting" ? null : "waiting" });
      ENTER.profile("profile", device.querySelector('[data-screen="profile"]'));
    } else if (el.hasAttribute("data-logout")) {
      const tv = firstTv();
      confirmSheet({
        title: "Log out of TeaTime?", body: `Your moments stay on ${tv ? tv.name : "your family’s TV"}. You can log back in any time.`,
        action: "Log Out", cancel: "Stay Logged In", danger: true,
        onConfirm: () => { sessionStorage.removeItem(SESSION_KEY); go("a1"); toast("Logged out"); },
      });
    } else if (el.hasAttribute("data-delete-account")) {
      confirmSheet({
        title: "Delete your account?", body: "Your moments are removed from every TV and from your families. This can’t be undone. The family group stays. Other members keep their own moments.",
        action: "Delete My Account", cancel: "Keep My Account", danger: true,
        onConfirm: () => { sessionStorage.removeItem(SESSION_KEY); go("a1"); toast("Your account is deleted"); },
      });
    } else if (el.dataset.editFrom) {
      saveSession({ editFrom: el.dataset.editFrom });
      go("edit-profile");
    } else if (el.hasAttribute("data-settings-connect")) {
      saveSession({ path: "d" });
      go("b3");
    } else if (el.hasAttribute("data-plan-included")) {
      toast(`Included: ${families().find((f) => f.community)?.community || "the community"} pays for TeaTime`);
    } else if (el.dataset.who) {
      saveSettings({ whoSees: el.dataset.who });
      ENTER["who-sees"]("who-sees", device.querySelector('[data-screen="who-sees"]'));
      toast("Saved. New moments follow this.");
    } else if (el.dataset.feedbackKind) {
      el.parentElement.querySelectorAll("[data-feedback-kind]").forEach((b) => b.setAttribute("aria-checked", String(b === el)));
    } else if (el.hasAttribute("data-attach-shot")) {
      saveSession({ feedbackShot: !loadSession().feedbackShot });
      paintAttach();
    } else if (el.dataset.external) {
      toast(`${el.dataset.external} opens in your browser`);
    } else if (el.hasAttribute("data-rate")) {
      toast("Opens the App Store or Google Play");
    } else if (el.hasAttribute("data-share-app")) {
      shareText("I send Mum photos on her TV with TeaTime. Have a look: https://teatime.family", "Link copied. Paste it into a message.");
    } else if (el.dataset.tvOpen) {
      const [famId, i] = el.dataset.tvOpen.split(":");
      openTvOptions(famId, Number(i));
    } else if (el.dataset.tvAdmin) {
      toast(`Only an admin can change this TV. Ask ${el.dataset.tvAdmin}.`);
    } else if (el.dataset.tvopt) {
      closeOverlays();
      const { famId, i } = tvPick;
      const f = families().find((x) => x.id === famId);
      const t = f.tvs[i];
      if (el.dataset.tvopt === "rename") {
        saveSession({ familyView: famId });
        openNameTv(famId, i);
      } else {
        confirmSheet({
          title: `Unpair ${t.name}?`, body: "Moments stop playing on it and the TV shows its code again. You can connect it any time with that code.",
          action: "Unpair", cancel: "Keep It Connected", danger: true,
          onConfirm: () => {
            updateFamily(famId, (fam) => ({ tvs: fam.tvs.filter((_, k) => k !== i) }));
            ENTER.tvs("tvs", device.querySelector('[data-screen="tvs"]'));
            toast(`${t.name} unpaired`);
          },
        });
      }
    } else if (el.hasAttribute("data-notes-more")) {
      openOverlay("notes-more", (l) => { l.querySelector('[data-notes-act="read"]').hidden = !unreadCount(); l.querySelector('[data-notes-act="clear"]').hidden = !(loadSession().events || []).length; });
    } else if (el.dataset.notesAct) {
      closeOverlays();
      const scr = device.querySelector('[data-screen="notifications"]');
      if (el.dataset.notesAct === "read") { markAllRead(); ENTER.notifications("notifications", scr); }
      else if (el.dataset.notesAct === "settings") go("notif-settings");
      else confirmSheet({
        title: "Clear all notifications?", body: "This empties the list on your phone. Nothing changes for your family or your moments.",
        action: "Clear All", cancel: "Keep Them", danger: true,
        onConfirm: () => { saveSession({ events: [] }); ENTER.notifications("notifications", scr); toast("Notifications cleared"); },
      });
    } else if (el.dataset.noteAct) {
      closeOverlays();
      const events = loadSession().events || [];
      const ev = events.find((x) => x.id === notePick);
      const scr = device.querySelector('[data-screen="notifications"]');
      if (!ev) return;
      if (el.dataset.noteAct === "read") saveSession({ events: events.map((x) => (x.id === ev.id ? { ...x, unread: false } : x)) });
      else if (el.dataset.noteAct === "delete") { saveSession({ events: events.filter((x) => x.id !== ev.id) }); toast("Notification deleted"); }
      else return ev.go === "f4" ? openPaywall() : go(ev.go || (ev.kind === "tv" ? "family" : "home"));
      ENTER.notifications("notifications", scr);
    } else if (el.hasAttribute("data-privacy-off")) {
      device.querySelectorAll("[data-privacy]").forEach((c) => { c.checked = false; });
      paintPrivacy();
    } else if (el.hasAttribute("data-privacy-save")) {
      const pick = (k) => device.querySelector(`[data-privacy="${k}"]`).checked;
      saveSettings({ privacy: { analytics: pick("analytics"), crash: pick("crash") } });
      const next = loadSession().privacyNext || "account";
      saveSession({ privacyAsked: true, privacyNext: null });
      go(next, { replace: next === "home" });
      setTimeout(() => toast("Your privacy choices have been saved."), 350); // after the route change (which clears later())
    } else if (el.hasAttribute("data-privacy-open")) {
      saveSession({ privacyNext: "account" });
      go("privacy");
    } else if (el.hasAttribute("data-forgot")) {
      toast(`We sent a reset link to ${email()}`);
    } else if (el.hasAttribute("data-resend-now")) {
      ENTER["email-code"]("email-code", device.querySelector('[data-screen="email-code"]'));
      toast("New code sent");
    } else if (el.dataset.retry) {
      saveSession({ netFail: null });
      ENTER[el.dataset.retry]?.(el.dataset.retry, device.querySelector(`[data-screen="${el.dataset.retry}"]`));
    }
  }, true);
  document.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-person][role=button]")) { e.preventDefault(); e.target.click(); }
  });

  const myPhotoDraft = () => { const d = loadSession().photoDraft; return d != null ? d !== "none" : !!myPhoto(); };
  function setPhotoDraft(pick) {
    saveSession({ photoDraft: pick });
    const src = pick === "none" ? null : pick === "library" ? "assets/photo-roses.png" : pick === "camera" ? "assets/hero-photo.png" : "assets/avatar-me.png";
    device.querySelector("[data-edit-avatar]").innerHTML = src ? `<img src="${src}" alt="">` : `<span class="avatar-disc avatar-disc-96" style="background:${tintFor(me().first)}">${escapeHtml((me().first[0] || "?").toUpperCase())}</span>`;
    paintEditSave();
  }
  window.setProfilePhotoDraft = setPhotoDraft;

  /* ---------- Review links ---------- */

  const twoFamilies = () => {
    freshState();
    const j = johnsonsFamily("admin");
    j.members = [{ ...me(), rel: "Daughter", admin: true, isMe: true, moments: 14 }, ...j.members.filter((m) => m.first !== "Sarah")];
    const nan = nanFamily();
    nan.role = "admin";
    nan.members = [{ ...me(), rel: "Granddaughter", admin: true, isMe: true }, ...nan.members.filter((m) => m.first !== "Joan"), { first: "Tom", last: "Johnson", rel: "Cousin", moments: 2 }];
    saveFamilies([j, nan], "johnsons");
    seedFamilyEvents();
  };
  PRESETS["p-person"] = () => { PRESETS["p-two"](); saveSession({ personView: "Tom Johnson", personFrom: "family", familyView: "johnsons" }); return "person"; };
  PRESETS["p-person-two"] = () => { twoFamilies(); saveSession({ personView: "Tom Johnson", personFrom: "family", familyView: "johnsons" }); return "person"; };
  PRESETS["p-person-error"] = () => { PRESETS["p-person"](); saveSession({ netFail: "person" }); return "person"; };
  PRESETS["p-waiting"] = () => { PRESETS["p-locked"](); return "profile"; };
  PRESETS["p-no-family"] = () => { freshState(); return "profile"; };
  PRESETS["p-settings-care"] = () => { PRESETS["p-care"](); return "settings"; };
  PRESETS["p-settings-two"] = () => { PRESETS["p-two"](); return "tvs"; };
  PRESETS["p-privacy"] = () => { freshState({ newAccount: true, privacyAsked: false }); ensureOwnFamily("The Johnsons", { tvs: [{ name: "May’s TV", place: "Lounge room", state: "on" }] }); addMyMoment(bulkMoment()); saveSession({ uploads: 1 }); return "home"; };
})();

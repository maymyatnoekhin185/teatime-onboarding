# TeaTime — UX spec

## Onboarding v2.1
Source: Figma `Uk1zH52TS6WFucHkYVFKJY`, section `13871:2156` ("ONBOARDING · one row per stage", rearranged 9 Dec: one row per stage in journey order, each screen once, as in the review menu; was one row per journey) and the flowchart `13903:5026` ("Onboarding v2.1 — flow, updated 17 Nov").
No welcome screen. Straight after sign-in the person names their family (E1), pre-filled from their surname, or joins one that already exists.

Seven journeys (one row each in Figma) plus the detail screens they share:
1. **Scanned the TV, new family.** TV QR → Sign in → E1 Name your family → Photo access → Moments found (Send now) → Home, moments arriving → Home, all in (with Memories).
2. **a · From an ad, TV in front of you.** Sign in → E1 → Photo access → Keep these → Which TV → TV in front of me → Home, moments arriving. **b · TV somewhere else / I don't know.** Which TV → Add another TV → Set-up message → Home, waiting → Home, connected.
3. **Skipped everything.** Sign in → E1 → Skip → empty Home → share with "+" → "Shared. Now connect a TV" → Home, waiting → TV connected, invite your family.
4. **Second member, family PIN.** Sign in → E1 → Join a family → E2 Enter the PIN → the family's Home. No approval.
5. **Second member, scanned the TV's small QR.** Sign in → F1 Join The Johnsons? → Ask to join → F2 Sent to Sarah → their own Home, waiting → (admin approves on F3) → the family's Home. Declined → E1 again.
6. **Care community.** Sign in → E1 → Care community → E4 Find their community → E5 Who lives there → E6 Is this them? (matched) or E7 You’re in. Kettle’s on! (no match, not blocked) → Photo access → Keep these.
7. **After onboarding.** G1 Home with the moment's Memories → G2 / G3 a story playing · Locked moments from the 4th upload → F4 paywall when the lock is tapped.

Every frame in the section is built, except the old TV QR screen (kept in Figma only as "current design" for comparison).

### Screen map
| Route | Screen | Goes to |
|---|---|---|
| `#tv` | TV · Put your family on this TV (8 Dec, client’s words) | QR → A1. "Start from an ad instead" → B1 (via `#ad`, which resets the journey) |
| `#ad` / `#tvqr` | Entry links, not screens | Set where the journey started, then open B1. `#tvqr` = scanned the small QR on the TV's Home, so sign-in continues to F1 |
| `#opening` (and the bare link) | The app opens | Plays the opening (see Opening), then A1 sign in. A fresh start, never onto Home (7 Dec, May) |
| `#a1` / `#b1` | Sign in (A1 / B1 copy) | Apple → Apple sheet · Google → Google sheet · Phone number → C1 · Use email instead → toast "Not in this build yet" (no email screens designed yet) |
| sheet | Apple system sheet | Share / Hide My Email · Continue with Face ID → "Signing in with Apple…" → E1 (F1 after the small QR). Swipe down, tap outside or Esc → back with nothing shown |
| sheet | Google account sheet | Any account → "Signing in with Google…" → E1 (F1 after the small QR). Same close rules |
| `#c1` | C1 · Mobile number | Send code (enabled at 9+ digits) → C2. Back → sign in |
| `#c2` | C2 · Enter the code | 6 boxes on one code field (SMS autofill works). Continue at 6 digits → C3. "Send again" clears and confirms with a toast |
| `#c3` | C3 · Your name | Continue (first name needed) → E1 (F1 after the small QR). Name appears on Home |
| `#e1` | E1 · Name your family | Pre-filled "The {surname}s" (editable; Continue disabled when empty) → photo prompt. Join a family → E2 · Care community → E4. Back → sign in |
| `#e2` | E2 · Enter the family PIN | 6 boxes on one field (two groups of three). Join the family at 6 digits: right PIN → family Home (`#joined`); wrong PIN → boxes turn red with "That PIN doesn't match a family…", cleared as soon as they type. "Open it" (invite link) → "later release" toast |
| `#e4` | E4 · Find their community | Search focused on arrival; results as you type with the matching part highlighted ("Chelt" also finds Chelsea); count line; clear (×). Tap a result → E5 (no Continue). No results → "No communities match" + "Can't find it?" hint |
| `#e5` | E5 · Who lives at {community}? | First + last name (both needed) → Find them. Matched (ignoring case) → E6, otherwise → E7 |
| `#e6` | E6 · Is this {name}? | Resident card (initial, name, room). Yes, join {name}'s family → photo prompt · Not them — tell the community → E7 |
| `#e7` | E7 · You’re in. Kettle’s on! | Family made, community told, nothing blocked. Go to Home → photo prompt (flowchart: photos as in Flow 2) |
| `#f1` | F1 · Join The Johnsons? | Ask to join → F2 · Not this family → E1. Back → sign in |
| `#declined` | E1 after a decline | Toast "The Johnsons declined your request…", then the normal E1 |
| `#f4` | F4 · Paywall | Opened from a locked moment (its lock or Unlock button, the locked photo on Profile, or the "moment is locked" notification), or "See plans". Shows "N moments are waiting" when any are locked. Subscribe → every locked moment unlocks and plays on the TV (demo toast, no payment), back where they came from · Not now / Back → nothing changes, back where they came from |
| `#g2` / `#g3` | A story playing | ~3 s per photo, auto-advancing; segmented progress; chip shows the month (timeline) or the place. Tap the right ⅔ → next, left ⅓ → back, hold → pause; ← → keys, Space pauses; X, Esc or the last photo → back to where it opened. Switching away from the app pauses it |
| `#a2` / `#b-a2` | Photo access (system prompt) | Allow → A3 / B2 · Limit Access or Don't Allow → limited screen |
| `#photos-off` | We can't see your photos yet | Allow photo access → A3 / B2 · Pick Photos Myself → picker · I’ll Bring Photos Later → empty Home |
| `#a3` / `#b2` | Your best moments (100 photos) | Send Now → Home with the bulk moment arriving (path A) / Keep These → B3 · "+92" → All 100 · Choose my own → picker · Skip → empty Home |
| `#all-photos` | All 100 photos | All ticked; tap to leave out; button counts what's left ("Send 99 photos" / "Keep 99 photos") → A4 / B3. Back discards changes |
| `#picker` | Choose my own · picker | Tap to number photos (max 10, toast past that); preview shows the last tapped; Next · N → New moment. X → where it was opened from |
| `#moment` | New moment (redesigned 4 Dec) | Swipe through every picked photo; thumbnails under it (tap to jump, + to add more, up to 10). Caption card: optional, up to 250 characters with a counter (the TV shows all of it, 3 Dec contract), "Written by TeaTime" while it is still a suggested caption. Sharing to card: current family + free uploads left, and where it plays ("Plays on May’s TV", "No TV yet…", or "Arrives locked…" from the 4th upload). Share → uploads over the preview → Shared → Home (D3 sheet on the first share with no TV; B3 during path B onboarding) |
| `#b3` | Where should they play? | Row 1 → B4 · row 2 → B5 · Later → Home (moments waiting for a TV) |
| `#b4` | Open TeaTime on the TV | Three steps as a vertical stepper (number, title, line). Each time it opens they play in order: number pops in, its text slides in, the line draws down to the next number (reduced motion: shown at once). Scan the TV’s code → TV on → Home (kept photos arrive) · Later as B3 |
| `#b5` | Add another TV | Send set-up → B6 |
| `#b6` | Send this to Mum | Share message → Home "Waiting for Mum's TV" → 5 s → connected + push |

### Scenarios
| Scenario | Behaviour |
|---|---|
| Phone | Screens fill the phone. Status bar and home indicator are the OS's; content respects safe-area insets. |
| Desktop / review | Phone shown as a 375×812 device. On wide screens a side menu jumps to any screen (8 Dec, rearranged): **9 folding sections in journey order**: 1 The app opens · 2 Sign in · 3 Your family · 4 Or a care community · 5 Your photos · 6 Connect the TV · 7 Home · 8 Memories and paywall · 9 Live (after 14 Dec), plus Christmas while it's on. Each section lists its screens (with the Figma code, A1, C2…, as a small badge), then **Start as**: the scenarios for that stage, which jump in with the choices made (they used to be one long list at the end). AI bulk upload links carry an AI tag. The section you're on opens by itself, its number turns pink and the link is highlighted; a Start as link stays highlighted on the screen it opened. Others stay open or closed as you left them; **Open All / Close All** at the top. **Find a screen** filters by words, code or link (`c2`, `scan`, `p-live`); Enter opens the first match, Esc clears. Each section shows how many links it holds. |
| Refresh / switch away and back | Each screen has its own URL; path, phone number, name, picked photos, caption and B5 details are kept for the session, so a refresh lands in the same place with nothing lost. |
| Shared screens | The app remembers the journey (A, B, D, the small QR), so sign-in, the photo prompt, Which TV and the set-up message each continue the right way. |
| Family name | Whatever is chosen on E1 (or the joined / care family) shows as "Sharing to" on New moment, in the invite text and in the timeline story's title. |
| Uploads | Bulk "Send now" / "Keep these" = upload 1; each moment shared after that is one more. Uploading is never blocked: from the 4th upload without a subscription the moment still uploads but arrives **locked** (blurred on Home with a lock, not on the TV, not opened). Tapping the lock opens the paywall. After subscribing nothing is locked again. Care-community families skip the paywall. The count belongs to the account: signing in (Apple, Google or phone) starts a new account at 0 uploads, no subscription, no families, so a new run in the same tab never inherits the last one. |
| Sign-in fails | Offline when signing in → toast "Couldn't sign in with Apple/Google. Try again."; buttons are ready again. |
| Closing a system sheet | Returns to sign in with nothing shown (per design note). |
| Name left empty (B5) | Wording falls back: "Send the set-up", "Waiting for their TV". |
| Different TV picked (B5) | Step 1 of the message names that TV's store. |
| Sharing (set-up, invite) | Phone share sheet. Closing it keeps you where you are. Where sharing isn't available the text is copied and a toast says so. |
| Picker over 10 | Toast "Up to 10 photos or videos per moment" (Figma Toast default). |
| Outside v2.1 | Feed actions, nav tabs, albums, camera, switching group, "Enter a Code from Family" on the TV (was "Got a code from family?") → toast "Not in this build yet: …". |
| Slow network | Dark background from first paint. Photos load only when their screen opens; tiles keep their size. |
| Keyboard / screen reader | Each screen moves focus to its heading, forms to their first field. Sheets close with Esc. Visible focus ring. |
| Reduced motion | Sheets, notification and press feedback don't animate. |

## Opening (7 Dec, from the real app, matched frame by frame to the 60 fps recording)
Every time the app opens, the real phone app plays a short logo animation. The prototype plays the same one, matched frame by frame against the original screen recording (60 fps): timings, sizes, positions and colours were measured from it, and checked side by side at the same moments. The TV plays the same file (`opening.js` + `opening.css`, kept identical in both repos), 3.3× larger.

| Time | What happens |
|---|---|
| 0 s | One petal glows in, dim and soft, leaning left, and straightens up |
| 0.35 s | It fans out clockwise from its base into a flower of 8 petals, which keeps turning slowly |
| 1.2 s | The flower shrinks and folds into the TeaTime logo: the petals on the right close onto the top-right one, then the lower-left ones swing up. (The flower is the logo's own three petals plus five more.) The heart lands a little bigger and settles |
| 1.7 s | The dot grows in; the flower becomes the logo (1.8 s); the orange petal swings out from behind (1.85 s), with two faint copies ahead of it |
| 2.4 s | "TeaTime" draws itself in stroke by stroke (e.g. the "e" is a "c" until its bar arrives), as the logo and the name slide left together. In the middle the logo is 7% bigger than its final size; it shrinks to it on the way |
| 3.2 s | "Your family is waiting" fades up under it, word by word |
| 3.95–5.3 s | Holds, then fades (0.45 s) onto the screen underneath, already in place |

- **When it plays:** when the app opens, always onto sign in: the bare link and `#opening` (→ A1), scanning the TV's code (TV → A1), an ad or the TV's small QR (`#ad`, `#tvqr` → B1). Never onto Home: reloading Home doesn't play it (7 Dec, May). Not on the "Start as…" presets or other review links, so reviewers land straight on what they asked for.
- **Skip:** a tap anywhere. Going to another screen (review links) stops it.
- **Reduced motion:** the finished logo and name for 1.6 s, then a quick fade.
- **Type:** Poppins (the app's own), only here: 34 px name, 14 px line. Logo 96 px, as in the app. The logo's pink is solid here, as in the app (the logo file's is 60% see-through, which looks darker on black).
- **TV only:** after the hold, the logo bursts into small TeaTime logos that fly out like butterflies (Ed, 2 Dec). The phone has no butterflies. Open: keep them on the TV, or end it with the same fade?

## AI bulk upload (4 Dec, OpenProject #3156)
From Peter's discussions on 16 and 25 Nov. Two layers of AI: the **first upload** picks the family's best photos and groups them into captioned events. **Later uploads** suggest new photos of the people the family has named. Photo access is still asked at the upload step (A2), not when the app first opens. Everything the AI finds can be changed or left out before it goes anywhere.

### What the AI keeps
**The best 100 photos from the last 3 months** (8 Dec: Peter changed 6 months to 3): photos with people that look like events, sharp. Screenshots, receipts and document photos are always skipped and stay on the phone; one quiet row under the events says how many. In the demo: 100 photos in 8 events, May – October.

### Pathways
| Moment | What they see |
|---|---|
| Allow (A2) → A3 / B2 | **Scanning.** "Finding your best moments", a thin progress bar, "Found 46 photos" and, small, "You can leave. TeaTime keeps looking." Events appear one at a time as they're found, newest first, as **little stacks of prints in a 2-column grid** (8 Dec, May chose B): three of the event’s photos with white borders, the cover on top and two fanned behind it; the caption TeaTime wrote sits under the stack ("A weekend in Daylesford", 2 lines at most) with "14 photos", and a tick on the top print’s corner. A new event lands on the grid and fans out. A shimmering empty pile shows where the next one will land. The main button waits ("Finding moments…"). Choose my own and Skip work at any time. |
| Scan finished | "Your best moments" · "From the last 3 months. Tap one to change it." (path B: "Saved until a TV is connected.") · the grid · one row: 🔒 "We skipped screenshots and documents ›" (no counts: Peter, 8 Dec, the scan takes time, so the numbers aren’t known up front). Button: **Send 100 photos** (path A) / **Keep 100 photos** (path B); the number follows every change. The grid fades out a little above the buttons, so the photos never butt against them. |
| Leave an event out | Tap the tick on its stack, like picking photos. The stack closes up and goes grey, its tick empties and "14 photos" becomes "Stays on your phone"; the button count drops. Tap the tick again to put it back exactly as it was. No strike-through, no extra words. |
| Tap an event | A tall sheet. At the top, small: "16 – 17 August · 14 photos". Then **the caption is the title**: big, editable in place (a pencil shows it can be changed; it highlights while typing, grows with the text, and shows "18/250" while focused). Under it a small ✦ "Written by TeaTime" label, gone once they change the words. Then **every photo in the event** in a 3-column grid, each with a tick ("Tap a photo to keep it on your phone" · **Untick All** / **Tick All**). **Done** stays at the bottom. Unticking every photo leaves the event out; ticking a photo in a left-out event brings it back with just that photo. |
| Closing the sheet any way | Done, a tap above it, Escape, Back or a menu link: whatever they changed is kept. Nothing typed is lost. |
| 🔒 row → sheet | "Kept on your phone" · "TeaTime only sends your family moments." and four rows with icons, no numbers: Screenshots · Receipts · Documents · Blurry photos and copies. **Got it**. |
| Left the screen mid-scan (another app, the phone locks, Back) | Coming back shows every event found so far straight away; the scan carries on from there. Nothing is sent until they choose. |
| Slow scan | The count keeps rising; nothing blocks them from leaving, picking their own or skipping. |
| No connection or no AI | Events are grouped by date and place from the photo data; the tiles show plain titles ("Daylesford, VIC · August"). "No connection, so no captions yet." In the sheet the title is empty with "Add a caption" and no TeaTime label. Review link `#p-scan-offline`. |
| Nothing found | "No family photos yet" · "A quiet few months! Pick some yourself, or add them later." **Choose My Own** or **I’ll Bring Photos Later**. Review link `#p-scan-empty`. |
| Limited access / Don't Allow | As before (`#photos-off`). |
| Sent / kept | Still **one** bulk moment (upload 1), as the shared contract says. Its Memories rings on Home are the Timeline plus the first two events (three rings at most, as before); each plays as a Memory with its caption. **The rings arrive** (8 Dec, May): hidden while "Adding 38 of 100 photos" runs; 3 s after the last photo is in, they fade up one after another, 0.45 s apart. Path B (no TV yet): the same 3 s after Home opens. Leaving Home before then: they arrive on the next visit. |
| Upload finished on Home | **Why we ask:** Peter’s second AI layer (16 and 25 Nov) is that later uploads suggest new photos *of the people the family has named*, and Person Memories are made only for named faces (shared contract). With no names, neither can happen. **8 Dec (May): a slim chip, not a card.** Once the last ring has arrived (about 1 s later, so only one thing moves at a time), one line slides in on the counter’s row, left of "1 / 100": three faces · "Who’s in your photos?" · ✕. It never covers the photo. Tap → Who’s this?. ✕ keeps it in Notifications ("Who’s in your photos? Name them"). Never a pop-up. |
| `#people` Who’s this? | **One face at a time** (8 Dec, May chose B): a bar of 4 at the top, a big round face, "Who’s this?", "In 41 of your photos · 1 of 4", a name field and quick names to tap (Mum · Dad · Nan · Pop · Me; a name already given to another face isn’t offered again). One button: **Next**, and **Done** on the last face (no Skip: an empty field moves on; Done with nobody named counts as Keep Them a Mystery). ‹ goes back a face with its name kept. **Keep Them a Mystery** keeps the names typed so far: opening it again from Notifications carries on at the same face. Named people get Person Memories (quietly, a notification row). |
| Back on Home after naming | The same slim chip: two photos · "Share 8 new photos" · ✕ (screen readers hear "8 new photos of Lily and Noah. 2 free uploads left"). Tap opens New moment with those photos and a caption written by TeaTime, ready to share or change. ✕ hides it. |
| Upload 2 shared | The next suggestion arrives on a later visit to Home (upload 3). From the 4th upload the card still shows; sharing arrives locked, as today. |

### Review links
`#a3` (scan from the start) · `#p-scan-done` (finished, nothing changed) · `#p-scan-offline` · `#p-scan-empty` · `#p-ai-people` (photos going in → rings arrive → the who’s-who chip) · `#people` · `#p-ai-suggest` (names given, suggestion for upload 2).

### Open with Peter
Free uploads after the bulk (contract: 3 in all) · how the TV timeline shows the events (TV repo) · whether the scan sends captions to a server or runs on the phone (privacy line on A2).

## Demo person (3 Dec)
The person using the phone is **May Johnson** (the Apple and Google sheets, Home, notifications, "from May’s upload"), so the journey follows May from sign-up to her own TV ("May’s TV"). Sarah Johnson stays in The Johnsons as another family member: the admin a joiner asks (F2, F3), her moments in the feed. Whoever scans the TV’s small QR is Tom Nguyen.

## Language
All wording uses **Australian English**: -ise spellings and colour/favourite, Mum and Nan, mobile number, suburb and postcode, lounge room, footy, afternoon tea; dates as 25 December 2026; times as 6:40 pm; single quotation marks (‘You’re in’). Demo people and places are Australian (Victorian suburbs, +61 numbers, Daylesford). Apple and Google system sheets keep their own wording.

**Labels (8 Dec, standup):** Title Case on every button, link and chip that does something ("Choose My Own", "Send 100 Photos", "Got It"); small words (a, an, the, and, or, of, to, in, on, at, by, for, with, from) stay lower case unless first or last; TV, PIN, AI and iPhone keep their own capitals. Titles, body text, captions, notifications, toasts and status lines stay in sentence case ("Your best moments", "Who’s this?"). Apple and Google sign-in buttons and the phone’s own sheets keep their wording.

**Positive words (8 Dec, Bac):** no "Skip" or "Not now". Every way out says what happens next, so people expect to come back: Paywall **Keep It Locked for Now** · scan and photo access **I’ll Bring Photos Later** · Which TV / set-up **The TV Can Wait** · Who’s this? **Keep Them a Mystery**, and its button is **Next** / **Done** (no Skip) · a left-out event "Stays on your phone" · nothing ticked **Tick a Moment to Send** · event sheet **Untick All** / **Tick All** and "Tap a photo to keep it on your phone" · nothing found "…or add them later." · the Home chip’s ✕ is read as "Later". "Cancel" on sheets stays (the phone’s convention). When showing Ed, explain why: the words promise a return, which makes people come back.

**A little fun (8 Dec, May).** The ways out and a few happy moments get a warm, playful line, so TeaTime doesn't sound like every other app; a light tea-and-family flavour is ours. Kept small on purpose: too much and it feels like we're joking at people. The top-bar ways out ("I’ll Bring Photos Later", "The TV Can Wait", "Keep Them a Mystery", and "Add Family" on Families) sit on a soft glass pill, so people see they can tap them; plain text up there read like a caption once the words got longer.
- **Where fun goes:** optional "later" choices, success moments, empty and waiting moments. At most one fun line per screen, and it still says what happens next.
- **Never fun:** sign in, the family PIN, photo access and privacy, money (the paywall title), errors, approving or declining a person, deleting or leaving, Apple/Google and phone sheets. Cancel, OK, Back and Allow stay plain.

| Where | Was | Now |
|---|---|---|
| Your photos (A3, B2, photo access off) | Add Photos Later | **I’ll Bring Photos Later** |
| Which TV (B3, B4) | Set Up TV Later | **The TV Can Wait** |
| Who’s this? | Name Them Later | **Keep Them a Mystery** |
| Home chip ✕ toast | Name them any time from Notifications | No rush. Name them any time from Notifications. |
| Join The Johnsons? (F1) | Not This Family | **Oops, Wrong Family** |
| Paywall (F4) | Maybe Later | **Keep It Locked for Now** (says exactly what happens: near money, honest beats cute) |
| Name your family, field cleared | (blank) | hint "The Johnsons, Team Nan, The Tea Crew…" |
| E7, care community set up | You’re set up | You’re in. Kettle’s on! |
| AI scan found nothing | Nothing with people from the last 3 months. | A quiet few months! … |
| Upload cancelled toast | Not shared | Nothing sent. Your photos stay on your phone. |

## Home and the tabs (one Home, built from what the person did)
Figma draws many Home frames (A4, A5, A6, B7, B8, D1, D4, D5, G1, the joined family, two TVs, family dropdown…). They are states of **one** Home (`#home`), worked out in `home.js` from what the person actually did. Sources: onboarding section `13871:2156` and "Other key screens" `13880:4501`.

### What Home shows
| Part | Rule |
|---|---|
| Title | "Your moments" while it's just you; the family name once the family has other members. Chevron opens the family menu (all your families, a tick on the current one, "+ Create a family group"); picking one switches Home to that family. |
| TV chip | Tappable in every state. No TV → "No TV yet" (opens Which TV). Otherwise it opens the **TV list** under the chip (C7b): each TV with its state ("On · seen 2 min ago" green dot, "Off · last seen yesterday" grey dot, "Waiting for the code"), then **Send a moment now** (picker) and **+ Add new TV** (Which TV for this family). Closes on a tap outside, Esc or the chip again. Label: one TV on → "{name} on" ("TV on" for an unnamed TV and while photos are arriving); all on → "2 TVs on"; some off → "1 of 2 TVs on"; all off → "TV off". |
| Care community | Once they joined through a care community (E6/E7), Home shows only a **My Families / Community** switch at the top (Figma 14138:6051): no title, TV chip or family name. Their TVs and family are in the Families tab. **My Families** = the normal Home. **Community** = the community's posts (activities, kitchen…) as moments; while the resident isn't confirmed yet (E7) it shows "Waiting for {community}" with a Pending pill instead. The family menu chevron isn't shown in this mode (switch families from the Families tab). |
| Members | "Just you" or "N members". |
| Feed | Every moment in the current family, newest first. Swipe up/down between moments, sideways through a moment's photos; "k / N" and the dots follow. Empty → "Share your first moment" (D1). |
| What you uploaded | **Send Now / Keep These** → one bulk moment: "100 photos · Aug – Oct 2026" (or the count left after unticking), with the Timeline and Daylesford memories on it, caption prompt "Six months in one go — add a caption". **Choose my own** → a moment with exactly the photos picked ("Just now · 3 photos") and the caption typed; no memories. **Skip** → nothing. Later "+" shares stack on top. |
| Status pill | "Adding n of N photos" while a bulk upload arrives; "Waiting for Mum's TV" after a set-up message; "Waiting for a TV" when moments exist and there's no TV (opens Which TV); "Waiting for Sarah" while a join request is pending; nothing once it's all playing. |
| Invite nudge | Only after a TV joins **after** they shared (D5) and it's still just them. Not on the bulk-upload Home. |
| Sheets over Home | D3 "Shared. Now connect a TV" (first share with no TV, once) · F2 "Sent to Sarah" · F3 "Tom wants to join" (admin). Swipe down, tap outside or Esc closes to Home. |
| Push | TV connected ("Mum's TV is connected…"), joined ("You've joined The Johnsons…"), approved ("Sarah said yes…"). |
| Action rail | Like fills the heart and counts up · Comment → not built · Save → "Save to phone" sheet (choose photos, white ticks, "Save N items") · ⋯ → sheet: Save to phone, Copy link, and on your own moments Edit (not built), Share to another family (when you have one), Delete (asks first). |

### What changes the state
| Choice | Effect |
|---|---|
| E1 Continue | Makes their family (admin, just them, family PIN). Path A (scanned the TV): that TV is added to the family. |
| A3 Send now · All 100 "Send N" | Bulk moment = upload 1; with a TV on, photos count in on Home. |
| B2 Keep these | Bulk moment kept for the TV, then Which TV. |
| B4 Scan the TV's code | TV on; kept photos start arriving. |
| B5/B6 Share message | That TV waits; 5 s later it's on (push), kept photos arrive. |
| New moment Share | Photos upload one by one over the preview ("Sharing to {family}… 2 of 3 photos", Cancel stops it), then **Shared** ("Mum will see it on the TV within a minute" / "It plays as soon as a TV is connected"), or D3 for the first share with no TV, or Which TV during path B onboarding. Leaving mid-upload sends nothing. |
| 4th upload onwards | Uploads as normal, then Home with that moment locked + toast "Uploaded and locked" + a notification (tap → paywall). "Sharing to" says "Free uploads used — this one arrives locked". Profile shows its photos blurred with a lock. Subscribe unlocks all of them at once. |
| E2 right PIN | Joins The Johnsons (their moments, Lisa's TV, 5 members) and opens Home. |
| F1 Ask to join | Their own empty Home + F2 sheet; 5 s later Sarah approves → Home switches to The Johnsons. |
| E6 / E7 | Family made for the resident ("Margaret's family", for Margaret), linked to the community; no paywall. E6 (matched) → community posts show at once; E7 (no match) → Community tab waits until the community confirms. |

### Tabs
| Route | Screen | Behaviour |
|---|---|---|
| `#families` | Families | One row per family: initial, green dot when its TV is on, "For X · N members · N TVs", "Admin/Member · PIN". Add family → sheet: Join with a family PIN (E2) · Create a new family. The sheet is left-aligned like every other pop-up (9 Dec). |
| `#family` | A family | Header: overlapping member faces (admin first, up to five, then "+N"), the family name large, "For X · N members · N TVs". **TVs** in one grouped card (row per TV with an On / Waiting pill, "Add another TV" / "Connect a TV" at the end → Which TV for that family; label "TVs · 2" when there are several). **Members · N** in one grouped card (a list, not the TV’s row of circles, so it fits any number): you first marked "(You)", then admins with a star badge; pastel avatars; each row says relationship · Admin · N moments ("No moments yet" when none); first four, then "Show all N members" expands in place. Invite (header) and Share on the **Family PIN** card (digits shown large) open the share sheet. Edit only for admins. Members see a **Leave icon** in its place (9 Dec, no ⋯ menu: the PIN is already on the screen) → "Leave {family}?" · Leave Family / Cancel. |
| `#family-edit` | Edit family | Family name and "Who is it for" fields (separate boxes; hint updates live). Save stays dimmed until something changes and the name isn’t empty. Below, one settings-style card of tappable rows with icons: **Leave this family** and **Delete this family** (red, admins only), with "Both ask before anything changes." under it. Both open a confirm popup that says what happens (Delete names how many members and which TVs are unpaired). Change photo → not built. |
| `#family-new` | Create a new family | Name (button enabled once typed) → new family, admin, just you → its family screen. |
| `#notifications` | Notifications | From what happened (TV connected, joined, approvals, "Lisa saw your photo…", waiting for a subscription, the family's activity once you're in one). Unread rows tinted with the option's colour; count badge; ⋯ marks all read; leaving the tab marks them read. Empty → "Nothing yet". Nav bell shows a dot while anything is unread. |
| `#profile` | My profile | Name, photo (Apple/Google) or initial, families as chips (Owner/Member, open the family), Memories row once they have uploaded anything (bulk or their own pick), Moments grid of their own photos with the count. Settings and photo edit → not built. |

Bottom nav on Home and every tab: Home · Families · + (share) · Notifications · Profile. The selected tab is a filled white icon with a white dot, the others are white at 60%, and the gradient "+" is the only colour.

### Review list: "Start as…" presets
Each fills in the choices a person would have made and opens Home (or its sheet): uploaded everything + TV on · uploading · chose 6 photos + TV on · kept photos, waiting for Mum's TV · skipped everything · shared, no TV · TV on, invite family · joined by PIN · asked to join, waiting · admin with a request · two families, two TVs (one off) · care community, linked · care community, waiting to confirm · 3 free uploads used · 4th upload, locked moment · TV connected, naming itself · TV skipped its name. Everything else is reached by clicking through.

### Colours (Option 3, chosen by the client on 25 Nov)
The client picked Option 3 "Analogous" from the four options in Figma `13960:30674` ("CTA colour options"). The other three options, the colour switcher and the Compare view have been removed. The Figma source for every colour is the Uplift V2 colour styles on the page "Style Guide + assets for version 2".

| Element | Colour |
|---|---|
| Background | Near-black #0E0C12, purple / pink glow at 45% |
| Primary button | Violet → pink gradient (#8A3FFC → #EC4899), white label. Disabled: white 12% fill, white 40% label |
| Secondary button | 2 px white outline at 30%, white label, no fill |
| Text buttons | White. "Use email instead" (A1 / B1) is white at 60% |
| Links and accents | Pink #EC4899: inline links, pagination dot, "Add new TV" outline, unread rows (pink at 16%) |
| Selected (ticks, numbered picks, chips, badges) | Violet → pink gradient, white mark |
| Brand moments ("+" share disc, avatar / TV rings, empty-state ring) | Violet → pink gradient |

To go back to the four-option review build, check out the commit before "Colour: Option 3 only" (or the `before-palettes` tag for the original palette).

### Shortcuts and choices to confirm
- On screen the auto-made clips are called **Memories**, not "Stories": Stories suggests something you post yourself, as on Instagram / Facebook. Figma’s working name was Stories, with Albums / Collections as alternatives — to confirm.
- A known Apple / Google account or phone number would go straight to Home; this build treats every sign-in as new.
- B4's "Scan the TV's code" skips the camera (A0, not drawn in this section).
- B7 → B8 and D4 → D5 run on a 5 s timer to show the moment the other TV joins.
- D2 ("New moment — from +") is the same New moment screen, as the design note says.
- Path B's All-100 button says "Keep N photos" to match B2's "Keep these"; the design shows "Send".
- B5's "Their TV" options (Google TV, Android TV, Amazon Fire TV, Apple TV) are placeholders.
- Family PINs are 6 digits, shown as 482 917. `482917` (E2 and the invite) is a placeholder; any other PIN shows the error.
- Communities and residents are placeholder data: Cheltenham Manor has Margaret Johnson (Room 12 · Lakeside wing), Cheltenham Gardens has Joan Smith. Several residents with the same name (a list with each family's admin) isn't built.
- "her" / "him" only appears where the design's own sample uses it (Margaret, Tom). Names typed by the family get "their" / "them".
- E7's button says "Go to Home" but the flowchart sends both E6 and E7 to photo access first; the build follows the flowchart. One of the two should change.
- F2 → approval runs on a 5 s timer (stand-in for the admin tapping Approve). Whoever scans the small QR signs in as "Tom Nguyen" so the F3 sheet matches.
- Uploads 2 and 3: suggested from the people the family named (see AI bulk upload). Every "+" share still counts as an upload.
- Subscribe on F4 takes no payment; price and plan name are "to confirm" in Figma.
- G1's dashed "AI groups coming later" circle (in the note, not in the frame) isn't drawn.

### Open questions (from the Figma section)
which entry comes first · app not installed after the scan · are bulk moments free, and when to ask for a subscription · bulk moments in the feed or in a "year" collection · typing a code on the TV vs "nothing typed on the TV" · "What TV is it?" when the sender doesn't know · second family member joining · care rooms · Samsung / LG "not supported yet" · photo date vs upload time on the TV · smart titles · the word on screen: photos, moments or memories.

### Asset note
The eight photos are the original Figma exports (~2 MB each, ~16 MB total). Fine for review; they need compressing before real users load them on mobile data.

## Christmas season (proposal, 30 Nov — for the client to review)

**Hidden for now (7 Dec, May).** Nothing below shows: no lights or sparkles, no star burst, no Christmas Memory, no Christmas app icons or theme, and no Christmas links in the menu, even for someone who picked a look or an icon before. Old Christmas links land on Home. All of it is kept: `CHRISTMAS_HIDDEN = false` in `season.js` brings it back as it was.

A light seasonal layer, like Google's: the app looks the same, with one festive touch that's easy to ignore. Nothing here changes a flow.

### Who gets what
| | Everyone | TeaTime Family (subscribers) |
|---|---|---|
| Fairy lights and a short sparkle on Home | ✓ | ✓ |
| Star burst on "Shared" | ✓ | ✓ |
| "Christmas 2026" Memory | ✓ | ✓ |
| Christmas app icon (14 to choose from: 4 festive, 6 modern, 4 playful; logo always in the real icon's layout) | — | ✓ |
| Christmas theme (gold and deep green beside violet → pink) | — | ✓ |

### Two looks to compare
- **Warm (Australian summer), recommended:** gold, pink and violet fairy lights; gold sparkles drifting down.
- **Snow:** white and ice-blue lights; soft snowflakes falling.

### Behaviour
- **When:** the real app turns it on by itself from 1 December and off after 6 January. No setting to find. This build keeps it **off** until a reviewer picks a look, so other reviews aren't affected.
- **Home:** a thin string of small fairy lights along the top, in the gap above the title. Nothing on Home moves and nothing is covered. No extra logo on Home: the festive logo shows where the logo already is (app icon, notifications, TV header). The sparkles or snow fall once, for about 10 seconds, each time Home opens, then stop. The lights twinkle slowly (never more than about once every 2 seconds). Nothing is tappable and nothing covers a button or caption.
- **Shared (a photo is sent to the TV):** gold stars burst out from the tick once.
- **Christmas 2026 Memory:** an Event Memory made from the family's Christmas Day and Boxing Day photos. In the real app it arrives quietly on 26 December (no pop-up), on Profile → Memories and beside the bulk moment on Home. Here it shows whenever a look is on.
- **App icon and theme** (Profile → "Christmas app icon and theme"):
  - Choosing an icon as a subscriber: the phone shows its own message ("You have changed the icon for “TeaTime”"). Apps can't hide it, so it's drawn here too. The icon also shows on TeaTime's notifications.
  - Choosing a Christmas icon or the theme without a subscription: opens the paywall (F4) with "Unlock the Christmas icon and theme". Subscribing comes back to the picker.
  - The theme only applies while the season is on. After 6 January the app goes back to the classic look. The icon stays until the person changes it (the phone owns it).
- **Reduce motion** (phone setting): the lights stay lit without twinkling, and there are no sparkles, snow or burst.
- **Wording:** neutral. "Christmas" names the Memory and the icons; no religious copy. Families who don't celebrate see only lights and a sparkle.
- **TV:** TV Home and ambient mode get the same lights and slow sparkles. That lives in the TV repo.

### Christmas app icons (built from the TeaTime logo)
**Layout rule (1 Dec):** every icon keeps the logo exactly where the real TeaTime app icon has it: same size, same place, same colours (petals from 11 to 104 across and 16 to 101 down on a 120 tile). The logo is never shrunk, recoloured (except Gold) or put inside another shape. Decorations only use the free corners and edges around it, and may tuck behind the petals. A white backing under the see-through petals keeps the logo's colours true on dark or coloured tiles.

The picker shows Classic, then three groups.

**Festive** (from the client's reference pictures):
1. **Santa:** a fluffy Santa hat on the right petal.
2. **Reindeer:** antlers and ears behind the petals.
3. **Ornament:** dark plum tile; the logo hangs from a gold string with a gold cap, a small red bow and holly by the dot.
4. **Pine garland:** deep red tile, pine branches and cones in the corners, gold sparkles.

**Modern:**
1. **Midnight:** deep violet night sky, soft glow and stars.
2. **Gold:** the logo in gold on deep green.
3. **Petal wreath:** a ring of brand-gradient petals around the logo on a dark tile.
4. **Fairy lights:** strings of lights across the top and bottom of a dark tile (replaces the Petal tree, which had no room once the logo is full size).
5. **Gift:** violet-to-pink wrapping with a gold ribbon and bow.
6. **Snowfall:** pale blue, falling snow and a snowdrift along the bottom (replaces the Snow globe, for the same reason).

**Playful:**
1. **Star:** a gold star in the top-right corner.
2. **Santa hat:** a small hat on the left petal.
3. **Holly:** holly and berries by the dot.
4. **Bauble:** deep green with two baubles hanging from the top.

**Earlier version (for choosing, 1 Dec):** the picker also shows the previous version of all 14 icons under "Earlier version · festive / modern / playful". In that version each icon sized and placed the logo its own way, and it had the Petal tree and the Snow globe. Once the client picks, the ones not kept come out. Choosing one shows "(earlier)" after its name on the Profile card.

### Review links
`#xmas-summer` (warm look) · `#xmas-snow` · `#xmas-off` · `#app-icon` · `#g4` (Christmas Memory) · `#xmas-shared` (Shared with the star burst). The first three fill in "uploaded everything, TV on" if nothing is set up yet.

## The TV names itself: the phone side (3 Dec)
The contract (both repos' `CLAUDE.md`): right after connecting, either way, the TV asks **"Who's watching?"** and the person in front of it types their first name. That name labels the TV everywhere. If they skip it, the TV keeps the name the family gave it on the phone.

| Moment | What the phone shows |
|---|---|
| Just connected (scanned on B4, or path A at E1) | The TV is a **New TV**. Home chip "TV on". TV list and family screen: "New TV · Asking “Who’s watching?”". Notification row: "Your TV is connected. It’s asking who’s watching." |
| Connected from a set-up message (B5/B6) | It keeps the name the family gave it ("Mum’s TV") while it asks. |
| They type their name on the TV | Every phone updates to **"Lisa’s TV"**: the chip ("Lisa’s TV on"), the TV list, the family screen, "Seen on Lisa’s TV". Whoever connected it gets the banner and a row: "**Lisa’s TV is ready.** Your 100 moments are on it." (the same words as the phone the TV draws on "Who's watching?"). The photos counting in on Home carry on underneath. |
| They skip it on the TV | With no name from the family, it stays "New TV" and the family screen row reads "Not named yet" with a chevron: tapping the row opens Name this TV (9 Dec: no separate Name It button). |
| **Name this TV** (family screen → tap a TV) | A sheet: "Whose TV is it? Their name shows on everyone’s phone, and the TV greets them with it." One field, Their first name, and a live preview, "Shows as Lisa’s TV". Typing "Lisa’s TV" or "Lisa's" still gives "Lisa’s TV". Save stays dimmed until a name is typed. Saving shows the toast "Saved. It’s Lisa’s TV now." Cancel, tap outside or Esc changes nothing. A named TV can be renamed the same way. While the TV is asking right now, the sheet says so ("You can name it here instead"). A TV still waiting for its code can't be named yet. |

Demo: 6 s after Home opens, a name is typed on the TV: a TV scanned in front of you is your own, so it becomes **May’s TV**; a TV set up by message is someone else’s, so it becomes **Lisa’s TV**. Review links: `#p-tv-naming` (connected, naming itself → Lisa’s TV) · `#p-tv-unnamed` (skipped on the TV: name it on the family screen).

## Live on the phone (1 Dec: the phone side of the TV's Live; ships after the 14 Dec launch)
The TV side lives in the TV repo (`UX.md` → "Live / watch together"). Live starts only when the person in front of the TV **chooses** to watch (Play the timeline, a story, a memory, a moment, or "Watch while you wait" on the TV's first use). The phone side is how the family hears about it, says hi and sees the reaction. Demo: May's phone (May Johnson, Lisa's daughter), while Lisa (Mum) watches "Christmas at Mum’s" on Lisa’s TV.

### Who hears about it
- Only the people whose photos are on screen get the notification, and only they can open the Live screen. These are the people the TV names in its pill ("Sarah and Ed can say hi"), so the TV never says someone can say hi who wasn't told.
- One notification per watch, at most one every 3 hours, none at night. A second watch inside 3 hours still shows the Live strip on Home, but sends no notification.
- Live switched off on the TV (This TV → Manage) means nobody is told and the phone shows nothing.

### Pathways
| Moment | What the phone shows |
|---|---|
| Lisa starts watching | Notification: "**Lisa is watching Christmas at Mum’s.** Say hi". In-app it shows as the banner at the top. A row also lands in Notifications with a pink **LIVE** tag. |
| Tap the notification, the row or the Home strip | **Live screen** (`#live`). |
| On Home while it's live | A strip under the title, "● Lisa is watching now · Say hi", which opens the Live screen. It takes the place of the status pill while the watch lasts. |
| Live screen | Top: back, "Lisa’s TV" and "● LIVE". **On Lisa’s TV now:** the photo on her TV right now, following along (title, "4 of 12", caption). **Family chat:** the same messages the TV shows, newest at the bottom. Others are on the left with their face, name and time; yours are on the right in the brand gradient, with "On Lisa’s TV" under them. A first line explains it: "Lisa started watching at 6:40 pm. What you send shows on her TV, beside the photos." |
| Saying hi | Quick replies ("Hi Mum! 👋", "Love this one ❤️", "Miss you", "Such a good day") send in one tap. Or type in the field (up to 120 characters, so it reads well on the TV; a counter shows from 100) and tap the send button. The send button stays dimmed while the field is empty. |
| Lisa reacts (Up on the remote) | The emoji lands on the corner of your bubble, and a line reads "Lisa reacted ❤️ to your message". If you have left the Live screen it comes as a notification instead ("Lisa reacted ❤️ to your message: ‘Hi Mum! 👋’") and a Notifications row. |
| Others say hi too | Ed's message appears the same way. The phone never notifies you about other people's messages, only about reactions to yours. |
| Lisa stops watching | The pill becomes grey "Ended". The TV card dims with "Lisa stopped watching · 6:58 pm". Quick replies and the field go away and are replaced by "She can’t see new messages now. Your chat stays here." and **Share a moment** (picker). The Home strip goes away. The Notifications row loses its LIVE tag and reads "Lisa watched Christmas at Mum’s". |
| Late tap (it already ended) | Opens straight to the ended Live screen. Nothing is sent by accident. |
| Typing when it ends | What you typed stays in the field, and send is dimmed with "Lisa stopped watching before you sent this". Nothing is lost and nothing is sent. |
| Leave and come back | The draft, the chat and the reactions are kept for the session (refresh too). |
| Back | Goes to where the Live screen was opened from (Home or Notifications). |
| Reduced motion | The LIVE dot doesn't pulse, and the TV card changes photos without a fade. |

### Not built / to confirm
- 120 characters per message (the TV shows it in a chat bubble): to confirm with the TV design.
- Unsending a message, muting Live for one family from the phone, the 3-hour limit and night-time quiet are rules only; they aren't simulated here.
- Care TV: the same screen ("Margaret is watching…"), and staff can't see the chat.

### Review links
`#p-live` (Lisa starts watching: the notification arrives on Home) · `#p-live-chat` (Live screen mid-chat: Ed has said hi, Lisa reacted to yours) · `#live-end` (Lisa stops watching: ended state) · `#live` (the Live screen as it is).

## The rest of the v2 screens (10 Dec, from the Figma page "May - Design Uplift Version 2")
Every Figma screen that wasn't in the prototype yet is now built and connected (local only until pushed). Code: `screens-more.js` (Profile extras, Settings, Notifications options, Privacy) and `moments-more.js` (moment actions, New moment extras, camera, albums). Demo only: nothing leaves the phone.

| Where | What happens |
|---|---|
| Profile | Pencil badge → **Edit profile** (P9): name field, Change Photo sheet (Take a Photo → camera · Choose from Library · Remove Photo · Cancel); Save lights up once something changed → back + "Profile updated". Gear → **Settings**. Locked moments show "N moments waiting until the family subscribes · Send Now" (P2/P7); tapping the line shows only those (P6), the chip's × undoes it. No family (P4): "No family yet · Add" and "Create or Join a Family". |
| Someone else's profile (O1–O10) | From a member row on the family screen, or a current member's name on a moment. Families you share, their moments, "No moments from Tom yet". An admin sees one remove icon (no ⋯): one family you run → "Remove Tom from The Johnsons?" (Remove Tom / Keep Tom); two or more → tick one or more families (all ticked to start; "Remove Tom from 2 Families"). After: the family screen + toast. Your own row opens your profile. |
| Settings (S1) | Family & TV (Connect to TV → TVs list, or Which TV when there's none · My families · Notifications) · Account (Edit profile · Account settings · Subscription → the paywall) · Support (Help us improve · About) · Log Out (confirm: Log Out / Stay Logged In → sign in). Care member: the room TV and the care community instead, "Included · {home} pays". |
| Account settings (S2) | Email address → new email → 6-digit code with a resend countdown → "Email updated" · Change password (Save Password at 8+ characters and matching; "Forgotten Your Password?" → toast) · Who can see my moments (3 choices, saved on tap) · Analytics and crash reports → Privacy choices · Delete Account (confirm: Delete My Account / Keep My Account → sign in). |
| Notifications settings (S3) | Switches by group: about the TV (seen, offline, Live), the family, the plan. Kept for the session. |
| Help us improve / About (S4, S5) | Kind chips, message, optional screenshot; Send Feedback → "Thanks, we’ve got it" → Done. About: legal links (open in the browser), Rate, Share TeaTime with a Friend. |
| TVs (TV1–TV5) | Every family's TVs with On / Off / Waiting. Admin: tap a TV → Rename This TV (the name sheet) or Unpair This TV (confirm: Unpair / Keep It Connected → toast); Add Another TV → Which TV. In a family you don't run the rows only say "Only an admin can change this TV". |
| Notifications (NT2, NT5, NT9) | ⋯ → Mark All as Read · Clear All (confirm: Clear All / Keep Them) · Notification Settings. Press and hold (or right-click) a row → Mark as Read · Open the Moment (or See Plans, Name Them, Open the TV) · Delete This Notification. |
| Privacy choices (PV1–PV3) | **Once, before the first Home of a new account** (signing in starts one), and from Account settings. Both switches on; Turn Off Both (hidden once both are off, the button then reads "Continue Without Sharing"); Save and Continue → Home + "Your privacy choices have been saved." |
| More sheet (MS1–MS2) | Your moment: Save to Phone · Edit Moment · Share to Another Family (off with "You’re in one family" when there's one) · Copy Link · Unlock Moment (locked, admin only) · Delete Moment (confirm: Delete / Keep It). Someone else's: Save to Phone · Copy Link · Report · Hide. |
| Save (SV0–SV3) | First save asks "Allow TeaTime to Add to Your Photos?" once. One photo saves straight away; several open the pick-what-to-keep sheet. |
| Edit moment (ED1–ED3) | Big preview, thumbnails with × (at least one stays) and +, caption, the family (can't change). Save Changes once something changed → Home + "Moment updated". Also from "Add a caption" on your moment. |
| Share to another family (SH1–SH3) | Families that already have it are ticked and dimmed ("Already shared"); pick the rest; "Share to Aunty Rose’s" / "Share to 2 Families"; with no free uploads the copy there waits (locked). All shared → "Done". |
| Hide (HD1–HD4) | A centred card: Hide This Moment · Hide All Moments from Sarah (or Hide All from the care home) · Cancel. Toast with **Undo** for 5 s. On this phone only. |
| Report (RP1–RP3) | Reason list (private; "call 000 first") → optional note with the reason and Change → Send Report → thanks, with "Also Hide Bev’s Moments". The reported moment leaves their feed while it's checked. |
| Comments (CM0–CM6) | The comment icon shows the count. Sheet: name · time, the comment, heart with count, Reply, View N Replies (threads fold). Reply fills "@Name" with a "Replying to" strip. Send appears once there's text; the new comment lands at the bottom, "Just now". Empty: "No comments yet". |
| New moment (M1–M3, S1, S3, S4) | In two or more families, Sharing to opens "Choose one or more families" (each with members and plan / free uploads left / will wait). Several → "2 families · 1 will get it now · 1 will wait to send" and "Shared to 2 families" after. Last free upload says so. No free uploads anywhere → the button reads **Save for Later** → "Saved · waiting to send" (Send Now / Keep It Locked for Now). A family on its own plan never waits. |
| Camera (U2, U2v, U2r) | From the camera tile on the picker, or Take a Photo on Edit profile. Flash (Auto/On/Off), flip, Photo/Video. Tap = photo; hold or Video = recording with a timer (up to 60 s), tap to stop. Review: "Saved to your phone as well", Retake / Use Photo (or Use Video). |
| Albums (U1 v2a+) | Recents ▾ on the picker → albums with counts; picking one changes the grid. |

**Not built (no design yet):** email sign-in, "Settings › Hidden" to undo old hides, the family photo on Edit family, picking one photo at a time, invite links, typing a family code on the TV (TV side).

### Review links
`#p-waiting` · `#p-no-family` · `#p-person` · `#p-person-two` · `#p-person-error` · `#settings` · `#p-settings-two` · `#p-settings-care` · `#p-privacy` · `#p-rail-others` · `#p-share-three` · `#p-edit` · `#p-save-later` · `#camera` (all in the review menu, sections 9–12).

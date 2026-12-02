# TeaTime — mobile app (design prototype)

This repo is the **mobile** side of TeaTime: an HTML/JS prototype built from the Figma onboarding flow (see `UX.md` for the full screen map).

## Sister repo: TV
The TV app design lives in a separate repo at `C:\Users\Htet\TeaTime-TV`. The mobile app and the TV are paired, so anything below must stay identical in both.

## Shared contract (keep in sync with the TV repo)
- **Connecting a TV (19 Nov, two ways only):** (1) **QR first.** The TV's first screen is "Scan to send photos to this TV". Its QR has the TV's id in the link; scanning starts mobile sign-in → "Name your family", and the TV pairs itself. (2) **"Got a code from family?"** If nobody is in front of the TV, the phone sends a set-up message with a **4-digit code** for the TV (Figma flow B5 → B6), typed on the TV. There is no TV-made pairing code and no family PIN on the TV any more. The TV Home also shows a small QR used by a second family member to ask to join (mobile screen F1 → admin approves on F3).
- **The TV names itself (30 Nov):** right after connecting (either way), the TV asks **"Who's watching?"**: the person in front of it types their first name (big on-screen keys, skippable). That name labels the TV everywhere: "Lisa's TV" on the phones, in notifications and in the TV's greeting ("Welcome, Lisa. Sarah has sent you 128 moments."). Skipped → the name the family gave it on the phone. Then the TV shows the moments arriving and plays a first viewing of the last 12 months before Home.
- **Family PIN:** 6 digits, entered in 6 boxes in two groups of three (e.g. `482 917`), **phone only**: a person joining a family enters it (E2), with no approval. The TV never asks for it.
- **Care community TV:** not a separate kind of TV. A TV connected to a care family (made for a resident on the phone, E6/E7) shows the family's moments plus the care home's posts ("From {community}" rail), titled "{resident}'s TV". It connects the same two ways (QR, or the 4-digit code, which staff can help type). No staff-only TV code.
- **TV states:** a TV that is off shows "Off · last seen", not "Waiting".
- **Moments:** the first 3 uploads are free; locked moments start from the 4th, and the paywall (F4) unlocks them so they play on the TV.
- **Memories:** auto-made clips are called "Memories" in both apps. They're made from all the family's photos, not per upload. Kinds: Person (named faces only), Event, Place, and date-based ones shown under "Looking back" (A year ago, Story, Month). A bulk upload stays one moment. New memories arrive quietly (no pop-up).
- **Captions:** up to 250 characters (set on mobile). The TV always shows the whole caption while a moment plays and in ambient mode (no "See more"); only the Home preview cuts it at 2 lines.
- **Live (1 Dec, chosen; ships after the 14 Dec launch):** the TV is live only when the person in front of it *chooses* to watch (Play the timeline, a story, a memory, a moment, the first viewing), never when it plays by itself (Cinematic, the memory wall, the slideshow). The people whose photos are on screen get one phone notification per watch (at most one every 3 hours, none at night), e.g. "Lisa is watching Christmas at Mum's. Say hi". What they send shows on the TV as a family chat on the right (faces, names, times, newest at the bottom); the viewer can't type, only react (Up on the remote: ❤️ 😂 😮 👏), which the sender sees as "Lisa reacted ❤️ to your message". Back hides the chat; a new message opens it again; it steps aside while an "Up next" card shows (2 Dec). The TV shows a "● LIVE" pill and has a Live on/off switch in This TV → Manage (off: nobody is told). Memory channels were removed; Live replaces them.
- **Copy:** Australian English on every screen.
- **Source of truth for visuals:** Figma file `Uk1zH52TS6WFucHkYVFKJY`.

When one of these changes here, change it in the TV repo too (and the other way round).

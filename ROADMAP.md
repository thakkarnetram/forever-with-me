# Forever With Me — Roadmap

> A private home for the people we've lost — their words, their voice, their moments, and our conversation with them.

This roadmap covers both repos:
- **App** — `ForeverWithUs` (React Native)
- **Server** — `ForeverWithMe-Server` (Express + MongoDB)

---

## Who it's for

**Everyone who has lost someone.** Parent, partner, child, sibling, friend — the app is relationship-agnostic. Copy never assumes "he", "Dad", or a religion; the user names their person and the app uses that name.

## What makes it different

| Existing category | Examples | Gap |
|---|---|---|
| Grief support | Grief Works, Grief Refuge | Generic content — nothing about *your* person |
| Public memorials | GoodGrief, Keeper, Ever Loved | Public & performative; fades after the funeral |
| Legacy capture | StoryWorth, Remento, HereAfter | Only works while the person is alive |
| AI griefbots | Project December, HereAfter AI | Ethically risky; researchers warn of harm |

**Forever With Me:** private, permanent, built around one specific person — centred on their words, their voice, and a place to write to them.

## Principles

1. **Private by default.** No ads. No selling or mining data. Journals are treated as the most sensitive data we hold.
2. **Free forever.** Core features are never paywalled. Anything a user has saved is never locked, deleted, or held hostage. **Export is always free.**
3. **Gentle, not engaging.** No streaks, badges, "progress", or surprise notifications. Every reminder is opt-in.
4. **Their words, their language.** Sayings are stored in the language they were said.
5. **No AI impersonation.** AI may help quietly (transcribe voice notes, tag photos) — it never "becomes" the person.
6. **Works offline.** Grief hits at 2am on bad connections. Offline-first, sync in the background.

## Model

- **Solo-first.** One private account; a user can add **multiple loved ones**.
- Every memory, saying, voice note, and letter belongs to a specific loved one.
- Family sharing and contributions from others come later (Phase 3) and are optional.

---

## Keeping it free — cost plan

Text is nearly free; **media is the only real cost**.

| Data | Approach |
|---|---|
| Text (memories, sayings, journals) | MongoDB Atlas (free tier to start), encrypted |
| Photos | Compressed on-device to JPEG (~150 KB each) |
| Voice | Re-encoded on-device to Opus ~24 kbps (~180 KB/min) |
| Media storage | MongoDB too — 500 KB upload cap, compressed on-device, encrypted, stored as binary |
| Video | The expensive one — cap clips (e.g. 60s @ 720p) or make it the only paid feature |

Atlas free tier is 512 MB total — roughly 3,400 compressed photos across all users. Watch usage; when it gets close, upgrade Atlas or move media to object storage. *(Verify current pricing before committing.)*

**If money is ever needed, in this order:**
1. Optional "keep it free for someone else" donation
2. Printed memory books
3. Paid tier for heavy video storage only

> **Decided (2026-12-05):** cloud sync through MongoDB, offline-first on the device. Cloudflare R2 and Firebase are dropped. Hosting is decided closer to launch.

## Encryption at rest

**Nothing a user writes or uploads is stored in plain text in MongoDB.**

- **Who holds the key:** the server (not end-to-end), so a user can never lose their memories and a new phone just works.
- **How:** AES-256-GCM per field. Each user gets their own data key. That data key is stored **wrapped twice** — once by each of two master keys — and either one can unwrap it.
  - **Primary key** — lives in the server env (`.env.dev` for now). Used day to day.
  - **Recovery key** — never on the server. Kept offline: password manager + a printed copy in a safe place.
  - Losing data requires losing *both*. If the primary leaks, rotate it using the recovery key; no user data is lost.
  - **Later:** when hosting is chosen, move the primary key into a managed KMS (AWS KMS / Google Cloud KMS) — it can't be lost by accident and deletion has a 7–30 day cancellable wait. Code stays the same; only where the primary key lives changes.
  - **Optional extra:** split the recovery key 2-of-3 (Shamir's secret sharing) — e.g. password manager, printed copy, a trusted person.
- **What is encrypted:** names, email, relationship, dates, memory/saying/journal text, places, context, and all media bytes.
- **Looking up by email:** store an HMAC of the normalized email (a "blind index") for login lookups, alongside the encrypted email.
- **What stays plain:** ids, owner references, timestamps used for sorting/sync, and media type/size.
- Account deletion destroys the user's data key as well as their documents.
- **Backups:** the Atlas free tier likely has no automated backups *(verify)*. Add a scheduled encrypted export (e.g. nightly `mongodump`) stored off Atlas. Data is already encrypted, so the dump is too.
- **Config:** server and app both read `.env.dev` for now. The server already gitignores it; add it to the app's `.gitignore`. The app needs a loader such as `react-native-config`.

---

## Data model (target)

```
User
  emailHash (HMAC, for lookup), email 🔒, name 🔒
  dataKey (wrapped by master key), createdAt

LovedOne                       ← new; everything hangs off this
  owner → User
  name, photoUrl, relationship
  birthDate?, passedDate?
  importantDates[]  { label, date, calendar: "gregorian" | "lunar-tithi", remind: bool }

Memory
  lovedOne → LovedOne, owner → User
  text, mediaUrl?, mediaType?, memoryDate?, place?
  createdAt, updatedAt

Saying                         ← new
  lovedOne → LovedOne, owner → User
  text, language?, context ("when they'd say it")
  audioUrl?

JournalEntry
  owner → User, lovedOne? → LovedOne
  mode: "reflection" | "letter"
  text
  createdAt

VoiceNote                      ← Phase 2
  lovedOne → LovedOne, owner → User
  audioUrl, durationSec, title?, recordedAt?, transcript?
```

Every query is scoped to the owner. All user content fields are encrypted (see *Encryption at rest*); media `*Url` fields become references to an encrypted `Media` document (≤ 5 MB).

---

## Phase 1 — "A home for them"

*Branch: `revamp/phase-1`. Goal: a launchable, trustworthy first release.*

### Foundations
- [x] **Line up auth.** The app calls `/start-auth` and `/verify-otp` (email OTP); the server only has `/signup` and `/login` (password). Move the server to email OTP, sent through **Gmail SMTP** (app password). OTPs are stored hashed and expire.
- [x] JWT payload uses the user id. Tokens expire, with a refresh flow.
- [x] Auth middleware on every protected route; queries scoped to the owner.
- [x] Logout in the app.
- [x] Account + data deletion (required by the Play Store).
- [x] Point the app at a configurable API URL, not a hard-coded LAN IP.
- [x] **Encryption layer** — per-user data keys, field encryption helpers, email blind index (see *Encryption at rest*).
- [ ] Generate primary + recovery master keys; store the recovery key offline.
- [ ] Scheduled encrypted backup of the database.
- [x] Remove the unused Firebase deps (decided: drop).

### Known server bugs to fix first
- [x] `app.use(cors)` → `app.use(cors())` (requests hang as written).
- [x] Signup: `User.create` isn't awaited, and `.save()` is called on a promise.
- [x] `memory.js` / `journal.js` use `export default` in a CommonJS project.
- [x] Signup response returns the password hash.
- [x] `journal.js` uses `default: Date.now()`, so every entry gets the server start time (should be `Date.now`).
- [x] Errors return raw objects with status 501. Return sanitized errors with the correct codes.
- [x] Add `helmet`, rate limiting (especially on OTP), and input validation.

### Features
- [x] **Loved-one profiles** — create / edit / list; supports more than one.
- [x] **"Things they used to say"** — text, language, context. *The signature feature; ship first.*
- [x] **Album** — a photo with its story, year and place, or a story on its own. Photos are shrunk on the phone to about 150 KB, without location details.
- [x] **Letters** — to them, or to myself. Saved while writing; the page turns dark at night.
- [x] **Calm Corner** — breathing animation, a random saying of their person, crisis helplines by country (e.g. India: Tele-MANAS 14416).
- [x] **Offline-first sync** — local store, plus background sync to the server.
- [x] **Export everything** — a ZIP that opens in any browser, with every photo.
- [x] **Memory book** — one person’s sayings, photos and stories as a book, saved as a PDF or printed. Letters only if chosen.

### Launch cut (if time is tight)
Profiles → Sayings → Memory Wall → Journal → Export. Polish the Calm Corner right after.

---

## Phase 2 — "Their voice"

- [ ] **Voice vault** — import audio via the OS share sheet (*WhatsApp → long-press voice note → Share → Forever With Me*), record in-app, attach audio to a saying.
- [ ] **Dates that matter** — birthdays and anniversaries with gentle, opt-in reminders; optional lunar (tithi) dates.
- [ ] **"On this day"** — strictly opt-in resurfacing.
- [ ] **Search** across memories, sayings, journals, and transcripts.
- [ ] Optional on-device or server transcription of voice notes (searchable, never a replacement for the voice).

## Phase 3 — "Others who loved them"

- [ ] **Story collection link** — a web form where friends and family add a story without installing the app. It lands in the user's space only after they approve it.
- [ ] **Optional shared space** — invite family to one loved one's space. Journals always stay private.
- [ ] **Printed books** — ordered from a memory book, as the dignified revenue stream.
- [ ] **Localization** — Hindi, Gujarati, and more.

## Later / exploring

- **Before it's too late** — record living parents and grandparents (prompts, voice, stories).
- **Pet loss.**
- **Web access** to the same account.

---

## Not doing

- AI that imitates or "speaks as" the deceased.
- Streaks, gamification, engagement-driven notifications.
- Ads, data selling, or paywalling anything a user has already saved.

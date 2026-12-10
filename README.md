# குட்டி கிளி · Kutti Kili

A Tamil-first self-care companion. You raise a small green parrot, Kili. Every
small good thing you do for yourself (water, a walk, study, prayer, calling
Amma, saving ₹50) is a grain (தானியம்) for Kili's bowl. When the bowl is full,
Kili flies on a little journey across Tamil Nadu and brings back a story.

Original product: its name, character, story world, wording and art are our own.

## Stack

- Next.js 16 (App Router) + TypeScript + Tailwind CSS v4, installable PWA
- Supabase (Postgres, Auth, RLS on every table). Use the Mumbai (ap-south-1) region.
- Fonts: Noto Sans Tamil + Inter (self-hosted by `next/font`, no runtime Google calls)
- No UI kit. Kili, the egg, the bowl and the kolam patterns are inline SVG.

## Run it

```bash
npm install
cp .env.example .env.local   # optional: add Supabase URL + publishable key
npm run dev                  # http://localhost:3000
```

The app works without Supabase. Onboarding saves to the phone (localStorage),
and sign-in shows a calm "server not connected yet" note until keys are added.

## Phase 1: foundations and onboarding ✅

**Data model** (`supabase/migrations/20261210000000_foundations.sql`)

| Table | Purpose |
| --- | --- |
| `profiles` | name, role (student / working / business / home), language, reminder times, friend code, lifetime unlock flag |
| `companions` | Kili: name, stage, grains, bowl size, days shown up, outfit, place |
| `goals`, `goal_logs` | the user's small goals and daily ticks |
| `checkins`, `reflections` | காலை வணக்கம் mood check-in and இரவு நன்றி reflection |
| `journeys` | Kili's trips to Tamil Nadu places and their stories |
| `inventory`, `ledger` | items and the grain ledger |
| `friends`, `vibes` | friends by code, preset kind vibes only (no free text) |
| `festivals` | shared festival calendar (read-only for users) |

Security rules built in:
- RLS is on for every table. Users only see their own rows.
- Friends can see only a friend's Kili (name, stage, outfit) via `friend_cards`, never goals, moods or notes.
- Vibes can only be sent to accepted friends and only from a fixed list of kind messages.
- `ledger` and `inventory` inserts are server-only, so nobody can mint grains or items from the client.
- `is_lifetime` (the ₹99 unlock) can only be set by the service role, i.e. the payment webhook.
- Kili's stage grows on `days_shown_up`, never on streaks.

**Onboarding** (`src/app/onboarding`), Tamil first, about 40 seconds:
1. Language (தமிழ் / English)
2. "நான் ஒரு…" role chips + optional name
3. Tap the egg, it wobbles, cracks and Kili hatches; name Kili
4. 3 starter goals suggested by role (pick up to 5, more behind "மேலும் ▾")
5. Morning and night reminder times (max 2 a day, can be turned off)
6. "Kili is with you now" → Today

Also in this phase: design tokens (light + dark), PWA manifest, icons and an
offline app-shell service worker, a sign-in screen (phone OTP, Google, email
link), and a preview of the Today screen (it becomes real in Phase 2).

Screenshots: `docs/screenshots/phase-1/`.

### Testing the database

The migration and an RLS test run on plain Postgres 16 with a small auth shim:

```bash
createdb kili_test
psql -d kili_test -f supabase/tests/auth_shim.sql \
                  -f supabase/migrations/20261210000000_foundations.sql \
                  -f supabase/tests/rls_test.sql
# → NOTICE:  ALL RLS CHECKS PASSED
```

### Manual test checklist (Phase 1)

- [ ] Fresh install opens on the language screen in Tamil.
- [ ] Tapping English switches every label at once; back to தமிழ் works too.
- [ ] "அடுத்து" on the role screen stays disabled until a role is picked.
- [ ] Changing role changes the suggested goals.
- [ ] Tapping the egg: wobble, crack, Kili appears (phone buzzes on Android).
- [ ] Leaving Kili's name empty uses "குட்டி கிளி".
- [ ] You cannot pick more than 5 goals; "மேலும் ▾" shows the full list.
- [ ] The reminder time pickers open the phone's clock; "no reminders" greys them out.
- [ ] Finishing lands on Today with Kili's name, the bowl at 0/10 and your goals.
- [ ] Close and reopen the app: it goes straight to Today.
- [ ] "Restart onboarding (for testing)" on Today starts again.
- [ ] Android Chrome offers "Install app"; the icon is Kili on off-white.
- [ ] Turn on airplane mode after one visit and reopen: the app still opens.
- [ ] With "Remove animations" on in Android settings, nothing bounces.
- [ ] TalkBack reads each step's title when the step changes.
- [ ] Dark mode on the phone gives the dark theme with no unreadable text.

## Phase 2: the daily loop ✅

**Today (இன்று)**: Kili in the kolam courtyard with a speech bubble, the grain
bowl, Kili's stage (குஞ்சு → இளம் கிளி → வளர்ந்த கிளி → ஞானக் கிளி) and
today's goals as big one-tap rows. Ticking a goal makes Kili hop, fills the
bowl and gets a kind line. Unticking gives the grain back.

**+ சேர்**: type naturally and it understands the day and time:
`நாளை 5 மணிக்கு டியூஷன்` → tomorrow 5:00 PM, `தினமும் காலை 6 மணிக்கு யோகா`
→ every day 6:00 AM, `call amma tomorrow 7pm`, weekdays (`வெள்ளி கோயில்`).
Future tasks show under "வரவிருப்பவை".

**காலை வணக்கம்**: 5 mood faces, Tamil feeling chips and a one-line note.
A low mood shows a gentle line with Tele-MANAS 14416.
**இரவு நன்றி**: "இன்று எதற்காக நன்றி?". Each gives one grain, once a day.

**Journeys**: when the bowl reaches 10, Kili flies to a Tamil Nadu place
(Marina, Madurai, Thanjavur, Kodaikanal, Rameswaram, Kanyakumari, Pichavaram,
village fields, Mamallapuram, Nilgiris). The next morning Kili is back with
an illustrated 3-line story, one reflection question and a postcard for the
"என் தமிழ்நாடு பயணம்" album (`/album`). All stories and art are original.

**Never punish**: no streaks, no sad Kili. Stage grows on days you showed up.
After 2+ days away Kili says "பரவாயில்லை, இன்று ஒன்றே ஒன்று போதும்".

The loop runs on the phone (localStorage) for now; syncing to the Supabase
tables from Phase 1 comes once a Supabase project exists.

Logic lives in pure functions (`src/lib/loop.ts`, `src/lib/parse.ts`) with
tests: `npm test` (16 tests).

For testing, "சோதனைக்கு" at the bottom of Today has "pretend it's tomorrow"
so you can see Kili come back without waiting a day.

### Manual test checklist (Phase 2)

- [ ] Tap a goal: Kili hops, the bowl count goes up, a kind line appears. Tap again: it goes back.
- [ ] Before 5 PM the morning card shows; after 5 PM the night card shows.
- [ ] Check-in with mood 1 or 2 shows the Tele-MANAS line.
- [ ] Check-in and night thanks each add one grain only the first time (editing doesn't add more).
- [ ] "+ சேர்" with `நாளை 5 மணிக்கு டியூஷன்` shows "நாளை · 5:00 PM" before you add it.
- [ ] A task for tomorrow shows under "வரவிருப்பவை", not in today's list.
- [ ] Reach 10 grains: Kili flies off, the bowl empties, the courtyard shows Kili is away.
- [ ] "Pretend it's tomorrow": Kili is back with the story card; collecting adds the postcard to the album.
- [ ] The album shows collected postcards in colour and the rest greyed out.
- [ ] Skip a few days (press "pretend it's tomorrow" 3 times): Kili greets you kindly, nothing is lost.

## Roadmap

3 culture and rewards · 4 calm tools · 5 friends and family ·
6 sharing · 7 notifications and ₹99 unlock · 8 world-class polish.

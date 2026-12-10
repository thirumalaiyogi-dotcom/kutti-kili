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

## Roadmap

Phase 2 core loop · 3 culture and rewards · 4 calm tools · 5 friends and family ·
6 sharing · 7 notifications and ₹99 unlock · 8 world-class polish.

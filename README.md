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

## Phase 3: culture and rewards ✅

**Bottom bar**: இன்று · கடை · ஆல்பம் · பண்டிகை.

**Shop (`/shop`)**: every grain earned is also saved in a wallet ("சேமித்த
தானியம்"), separate from the bowl. Spend it on Kili outfits (jasmine garland,
veshti angavastram, silk pavadai, cooling glasses, kumkum pottu) and
courtyard items (kolam, brass lamp, tulsi pot, wooden swing, filter coffee
tumbler). One new item arrives every Friday (`weeklyItem`). One item per slot;
tap again to take it off. No real money anywhere in the shop. Existing users
get a wallet equal to the grains they had already earned.

**Festivals (`/festivals`)**: Christmas 2026, then the 2027 Tamil Nadu
government holiday dates for Pongal, Ramzan, Tamil New Year, Bakrid,
Vinayagar Chathurthi, Ayudha Pooja and Deepavali, plus Aadi Perukku
(Aug 3) and Karthigai Deepam (Dec 11, 2027). For 3 days either side, Kili
and the courtyard dress up (star, sugarcane and pongal pot, lamps, crescent
lantern, mango-leaf thoranam…) and a festival goal joins Today's list.

**Thirukkural of the day**: 31 kurals picked for everyday life, with our
own simple Tamil and English meanings. "WhatsApp status-இல் பகிர்" draws a
1080×1920 card with Kili (in today's outfit) and shares it through the
phone's share sheet, or saves the image where sharing files isn't supported.

Testing helper: "பண்டிகை அலங்காரம் பார்" under சோதனைக்கு cycles festival looks.

`npm test`: 25 tests (adds wallet, shop, festival week and kural tests).

### Manual test checklist (Phase 3)

- [ ] Tick a goal: the shop wallet goes up by one. Untick: it goes back.
- [ ] Buy an item you can afford: the wallet drops by its price and Kili wears it.
- [ ] Items you can't afford say how many more grains you need.
- [ ] Wearing a second body item swaps it; tapping "அணிந்திருக்கிறது" takes it off.
- [ ] Courtyard items show on Today and in the shop preview.
- [ ] The "இந்த வெள்ளி புதுசு" item changes after Friday (use "pretend it's tomorrow").
- [ ] Festival preview: Kili and the courtyard change, and the festival goal appears at the top with a red label.
- [ ] Festivals page lists dates and "N நாளில்"; the current festival is highlighted.
- [ ] The kural changes each day. On Android, the WhatsApp button opens the share sheet with the image.

## Phase 4: calm tools ✅

A new **அமைதி** tab (Calm corner) with:

- **Breathing** with Kili: 3 patterns (4-2-6, 4-7-8, 4-4-4), 1/3/5 minutes. The circle grows and shrinks
  with the breath. Kili speaks the steps in Tamil using the phone's own voice (Android has a Tamil voice;
  if a phone has none, the words on screen guide you). The voice can be switched off.
- **5-4-3-2-1 grounding**, one step at a time, with Tamil examples.
- **Sleep sounds** made live with Web Audio (rain, sea waves, temple bell, night field): no downloads,
  works offline. Fade-out timer of 15/30/60 minutes and a volume slider.
- **Exam mode**: 25+5 or 50+10 study/break timer that survives the phone sleeping, a count of study
  blocks done today, and exam countdowns (exams in 3 days or less turn yellow; past exams drop off).
- **This week**: last 7 days of moods and goals, averages, the feeling that came up most, the best day,
  and whether mood was better after nights with a thanks. Earlier weeks too.
- **Help page**: Tele-MANAS 14416 (or 1-800-891-4416), 104 and 112 with one-tap call buttons.
- In the morning check-in, a hard mood offers "breathe for 1 minute" and the helplines; words that
  suggest self-harm (Tamil or English) show a call card for 14416. Nothing is blocked or sent anywhere.

Logic lives in `src/lib/calm.ts` (tested in `tests/calm.test.ts`), sounds and voice in `src/lib/sounds.ts`.

### Check it on your phone

- [ ] Calm tab → Breathe → Start: the circle grows on "உள்ளே இழுங்கள்" and shrinks on "வெளியே விடுங்கள்".
- [ ] With volume up, Kili speaks in Tamil (Android). A soft bell rings at the end.
- [ ] Sleep sounds play with the screen locked, and fade out at the timer.
- [ ] Exam mode: start, lock the phone for a minute, come back: the time is still right.
- [ ] Add an exam for 2 days from now: it shows "இன்னும் 2 நாள்" in yellow.
- [ ] The call buttons on the help page open the phone dialler.

## Phase 5: friends and family ✅ (sample mode until a server is connected)

The **நண்பர்கள்** tab replaces the festivals tab (festivals are now a button on Today).

- **Friend code** `KILI-XXXXXX` made once per phone, with copy and "send on WhatsApp".
- **Add by code**, friend requests (accept/decline), and a friend list showing each Kili, its stage,
  and "here today". Nothing else about a friend is shown.
- **Vibes**: 6 preset kind words only (கலக்கு!, சாப்பிட்டியா?, ...). No free text between people, and each
  vibe can go to the same friend once a day. New vibes show on Today and as a dot on the tab.
- **குடும்ப கூடு (family nest)**: create or join with a code, everyone's goals fill one pot of 30 grains a week
  (Monday to Sunday), members' Kilis and weekly goal counts, vibes to members.
- **No server yet** (the owner chose this): adding a real code explains that, and "show sample friends"
  fills in clearly tagged sample friends who reply to vibes, so the whole flow can be tried.

### Server side, ready for later

`supabase/migrations/20261210010000_friends_nest.sql` adds `daily_marks`, `nests`, `nest_members`, the
functions `add_friend(code)`, `my_friends()`, `create_nest(name)`, `join_nest(code)`, and fixes a policy so only
the person who was asked can accept a friend request. `supabase/tests/rls_friends_test.sql` checks that
friends see only "here today", nest members see goal counts, strangers see nothing, and moods never leave.
Run all database checks with `npm run test:db`.

## Phase 6: sharing ✅

- **Share page** (`/share`, from "📤 என் நாளைப் பகிர்" on Today and "📤 இந்த வாரத்தைப் பகிர்" on the week page):
  three 1080×1920 cards for WhatsApp status, with a live preview.
  - **Day**: goals done out of planned, the list of finished goals, calm and study blocks, thanks.
  - **Week**: days showed up, goals per day as bars, totals.
  - **Month**: a Monday-first calendar with the days you showed up, goals, thanks and postcards.
- Kili's headline is always kind ("இன்று ஓய்வு நாள். அதுவும் சரிதான்" on a quiet day). Cards count what was
  done and never point at what was missed.
- Privacy: name on/off, moods only if you switch them on, and notes or thanks text never go on a card.
- On Android the share button opens the share sheet (choose WhatsApp → My status). Elsewhere it saves the image.
- The Thirukkural card now uses the same drawing helpers (`src/lib/cardCanvas.ts`).

Logic in `src/lib/report.ts` (tested in `tests/report.test.ts`), drawing in `src/lib/cards.ts`.

## Phase 7: reminders and the ₹99 unlock ✅

**Reminders** (`src/lib/reminders.ts`, `src/lib/notify.ts`, `public/sw.js`, `/settings`)
- At most 2 a day, in Kili's voice, with a different line each day. The morning one is skipped after a check-in, the evening one after thanks.
- While the app is open, `ReminderClock` shows the next one on time. When it is closed, the service worker shows due reminders on `periodicsync` (Chrome, installed app only; the browser decides how often).
- Because web notifications can sleep, Settings also offers a calendar file (`.ics`, two daily repeating events with an alert). This is the sure-shot path.
- Tapping a reminder opens `/today?from=reminder&slot=...`: Kili says the line (aloud if the voice is on) and opens the check-in or thanks sheet.

**₹99 lifetime unlock** (`src/lib/server/pay.ts`, `/api/pay/*`, `src/lib/checkout.ts`, `src/lib/premium.ts`)
1. `/api/pay/order` creates a ₹99 Razorpay order (notes `app: kutti-kili`).
2. Razorpay Checkout (UPI first) runs in the browser.
3. `/api/pay/verify` checks the signature **and** fetches the payment from Razorpay (captured, ₹99, INR, our app) before it signs an unlock token with `UNLOCK_SECRET`. The browser's word alone never unlocks.
4. New phone: `/api/pay/restore` with the `pay_...` ID from the receipt.
5. `/api/pay/webhook` verifies `X-Razorpay-Signature` and logs the event (Vercel logs are the audit trail until a database is connected).
- What the unlock adds: sea/bell/night sounds, 4-7-8 and 4-4-4 breathing, the 50+10 study block, the monthly card. Check-in, goals, help numbers, grounding, calm breath, rain, day and week cards stay free. Change the split in `src/lib/premium.ts`.

**Admin**: `/admin` (not indexed) lists payments live from Razorpay with masked payer details. It needs `ADMIN_KEY`.

**Setup (Vercel > Project > Settings > Environment Variables)**: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `UNLOCK_SECRET`, `ADMIN_KEY` (see `.env.example`). Use Razorpay **test** keys first. Without keys the app says "payments coming soon" and nothing breaks.

## Phase 8: polish ✅

- **Accessibility**: axe (WCAG 2.1 AA) runs on every page in Tamil and English, light and dark, with sheets open. 12 issues were fixed, all colour contrast: the primary green is now `#24733f` (5.8:1 on white). Result: 0 violations.
- **Speed**: Lighthouse on mobile scores 92–99 for performance and 100 for accessibility, best practices and SEO. The first-time welcome screen is now in the first HTML, so it no longer paints blank.
- **Privacy**: `/privacy` in plain Tamil and English. Settings > Your data can download everything as JSON or delete everything (with a confirm sheet). There are no ads, analytics or trackers. Security headers are set in `next.config.ts`.
- **Resilience**: a friendly Kili 404 and error page. The service worker also caches `/help`, calm tools, settings and privacy for offline use.
- **Testing tools** moved off Today. Open `/settings?test=1` to pretend it's tomorrow, preview festivals or restart onboarding.
- **Tests**:
  - `npm test`: 53 unit tests
  - `npm run build && npm run e2e`: 9 Playwright smoke tests, including axe on every route, a 320px overflow check, reminder deep links, the ₹99 lock, delete-all and the 404
  - GitHub Actions (`.github/workflows/ci.yml`) runs tsc, lint, unit, build and e2e on every PR.

## Phase 9: Kili comes alive ✅

- **Rigged Kili** (`src/components/Kili.tsx` + "Kili rig" in `globals.css`): body, head, near and far wing, tail and two legs are separate parts with their own pivots. Actions: `idle` (breathe, blink, tail sway, looks around), `look`, `walk`, `peck`, `fly` (both wings beat, legs tuck), `sleep` (eyes shut, head tucked, floating z), `hop` (squash and stretch, wing flutter, open beak).
- **Living courtyard** (`LiveKili.tsx`): Kili wanders, turns to face where it walks, pecks at grains, naps from 10 PM to 5 AM, and hops and chirps when tapped or when you finish something. With reduced motion, Kili stays put.
- **Hatching**: tap the egg 3 times. Cracks spread and light leaks out, then the shell top flies off, shards and feathers scatter, a light bursts, and the chick rises from the bottom shell with a chirp.
- **Goal tick**: a grain flies from your finger into Kili's bowl. When the bowl fills, Kili flaps away on the journey.
- **Sounds** (`src/lib/sfx.ts`): chirps, crack, shatter, wing flaps, grain, sparkle and yawn, all synthesised with Web Audio (no files, no licences). They can be turned off in Settings.
- Demo video: `kili-alive.mp4` in the project files.

## Roadmap

All 8 phases are done. Next, when you are ready: a Supabase project for real friends and cloud backup, and Razorpay live keys.

## Phase 10: the village courtyard

- `src/components/VillageScene.tsx`: Today's top is now a full-screen Tamil Nadu courtyard drawn in SVG layers: sky, hills with a far gopuram and coconut palms, compound wall, a tiled house with thinnai, pillars and jasmine, a neem tree, and the swept floor with the morning kolam.
- `src/lib/sky.ts`: the hour picks dawn, day, dusk or night (sky colours, sun or moon and stars, lit window and lamp, fireflies).
- Small life: drifting clouds, a flock of birds, the neem crown swaying, a falling leaf, a butterfly, twinkling jasmine. Far layers move slower on scroll (parallax). All of it stops for reduced motion.
- The day's list sits in a sheet that rises over the courtyard; its handle scrolls to the goals.

## Phase 11: painted Kili and courtyard

- Art made with an AI image tool from our own prompts (no other app's art used); sources in the project files `kutti-kili/art/`.
- `public/kili/*.webp`: Kili cut into parts (head, closed-eye head, body, folded wing, open wings, tail, legs). `Kili.tsx` places them in the same rig groups, so every Phase 9 action still works; blinking swaps in the closed-eye head, flight swaps in the open wings.
- `public/village/{day,dusk,night}.webp`: the courtyard paintings behind Today (dawn = day with a warm wash). Kili stands on the painted kolam via container-query maths in `today/page.tsx`. Butterfly, falling leaves, birds and night fireflies are drawn on top.
- `public/kili/mood/1-5.webp`: Kili's faces for the mood picker and the week view.
- Share cards inline the part images before drawing, so the painted Kili shows on cards too.

## Recorded sounds (Phase 12)

Five 8-second clips in `public/sound/` (taken from the owner's AI videos, loudness-matched, ~100 KB each) are played with `playClip` in `src/lib/sounds.ts`; `clip()` in `src/lib/sfx.ts` respects the Settings sound toggle. Kili's voice (`kural`) plays on tap, wings (`siragu`) when Kili leaves on a journey, the egg (`muttai`) when it breaks, a soft courtyard bed (`mutram`) on Today in the daytime after the first tap, and the veena theme (`veenai`) through onboarding. Veena (free) and Village morning (premium) are also in the sleep sounds. The service worker caches `/sound/` for offline use.

## Painted shop items (Phase 13)

`public/shop/<key>.webp` are cut from the owner's two AI sprite sheets (originals in project files `art/shop-outfits.png`, `art/shop-courtyard.png`). The shop shows them instead of emoji; `Kili.tsx` places worn items with `<Wearable>` in the rig's 200x220 units; `Courtyard.tsx` stands placed items in the courtyard. New item: Nethi chutti (head slot, 20 grains).

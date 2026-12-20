# Status

Codex writes here after every milestone: done, changed from the plan, next.

## Before the build

- Handover written 21 December 2026. Nothing is built yet.
- The world, models, screens, lookdev and the job, farm and save code are final references. `node reference/missions/test.mjs` says "all good".
- Next: milestone 1.

## 1. A morning at home

- Done — Static Vite build, host and district, streamed terrain, animated farmer, the 18 plots, water, crops, store, Today and touch controls. Built and opened in Chrome, walked and opened the store without console errors.
- Changes — Used tanzir71 to match Open Bengal. The baked home contains 16 beds and two macha. One seasonal crop starts ready to pick. The existing shader and pixel helpers remain JS alongside strict TypeScript. Distribution contains the game and credits, with design working files kept locally.
- Next — Fireflies, birds, sleep and saves.

## 2. Fireflies

- Done — Night walk with shader flashes, creep, sweep, release, lamp, jar, card and spray. Yard controls, predators, morning report, title, pause, share panel, alternating save slots, import and export. Built and played through dusk in Chrome without console errors.
- Changes — Added a dusk skip at the house. Predators use warning tags and simple scare rules. Fowl are grouped by location. Run end becomes reachable with jobs. Added optional clock.advance for sleeping.
- Next — Job boards, van travel and skills.

## 3. Jobs that never end

- Done — Seeded three-offer boards, six playable types, stage and skill saves, van and bus routes, near passes, stalls, energy, market sales, tools, supplies, run end. Built and walked to the first board in Chrome without console errors.
- Changes — Van follows the supplied road centreline, with lateral steering, braking, reverse and a bell. Traffic uses scheduled passes. The chart lists destinations and market days. Board quantities and buyers follow the actual seed.
- Next — The breach and its crew.

## 4. The bandh is broken

- Done — Breach simulation with the tide, current, erosion, second crack, site-specific pit, gap, high road and gher. Crew chain, sacks, rain, rescues, score and report. Built and played in Chrome without console errors.
- Changes — The crew joins as one group. The high-road rescue uses E at the flock. Water is a widening surface over the site.
- Next — The seine, sorting fish and winter sap.

## 5. The seine and the sap

- Done — Ber jal simulation, crew call, lifting, timed small-fish return, winter pots and gur. Two starting seasons available. Built and walked in a winter run in Chrome without console errors.
- Changes — Pull with E on a guided bank path and hold Shift to rush. Sorting keeps the large catch automatically. Hanging a covered pot includes the cut. The supplied model has the bamboo skirt attached.
- Next — Four seasons, motor van, river travel, city and cards.

## 6. All of Khulna, all year

- Done — 17 destinations, all four seasons and all nine job types, motor upgrades, diesel, dingi hire, current, river traffic, Khulna stations, district-wide patterns and card collection. Built and walked in spring, opened chart in Chrome without console errors.
- Changes — Kept baked coordinates even where the Nalian card sits nearer the village board than its river landing. Trips by road or bus are possible to every board. Twists use simple effects, with some hazards represented by the skill timing or outcome.
- Next — Doors, neighbour care and Open Bengal integration.

## 7. Ready for Open Bengal

- Done — District contract, ground-id mask for synchronous contains, eight exits, game-minute catch-up with neighbour care, safe position, outfit callback, wallet and host flag for a three-day bar. Built, walked and opened the exit list in Chrome without console errors.
- Changes — The mask is a packed copy of the baked ground flags. The standalone exit offers immediate return or a three-day trip. Host additions are optional.
- Next — Sound, phone, offline use, accessibility, detail levels and credits.

## 8. Sound, phone and finish

- Done — Three crossfading scores, synthesized local effects and licences, touch HUD and safe areas, settings, controls, clear type, slow flashes, reduced motion, offline cache, share PNG, credits and three levels of instanced prop detail. Built, walked and paused in Chrome without console errors.
- Changes — Suno showed Out of Credits and disabled creation. Used original 146.88-second Web Audio arrangements and ZzFX effects instead. The service worker starts after opening a run.
- Next — Milestone 9. Port and run the reference suite, play on desktop and mobile sizes, fix, balance and report limitations.

## 9. Playtests, balance and offline recovery

- Done — Ported the reference suite, simulated 14,350 jobs, exercised all nine job controllers and checked saves, offline play, storage denial, eight doors and neighbour care. Chrome resumed a market job after 62 seconds at both sizes. Added home fishing, palm harvest, food and rain tank use, van remounting and route lines. Fixed mobile layout, overlapping interactions, crew calls, duck following, visibility at the ghat, the lane across the pond and offline cache matching. See [playtest notes](verification.md).
- Changes — The service worker now also starts after a short wait on the title. A crew call frees the net from hyacinth. Used the baked 74 m east–west width at the landing, preserving the map. The tests use accelerated simulations and Windows browser engines. Some effects and hazards are simplified as recorded above.
- Next — Published build ready for players. Check sustained performance and touch play on physical Android and iPhone, desktop Safari, warning coverage and hand-played season balance.

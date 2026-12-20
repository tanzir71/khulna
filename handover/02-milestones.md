# Milestones

Each milestone ends with a push to `main` and a page that plays. The owner starts playing after milestone 1. Nothing is tested properly until milestone 9; until then, only check that the build finishes and the page plays without console errors.

Do them in order. If something in a milestone fights back for long, ship the simple version, note it in `STATUS.md` and move on. From the first commit, keep `src/host` and `src/district` apart as `07-joining-open-bengal.md` says.

---

## 1. A morning at home

**You can now:** open the link, walk out of your house at Sahas, pick okra on the gher dyke, fill a kolshi at the pond and water a bed, wade into the pond, and walk down the lane towards Dumuria, on a laptop or a phone.

- Vite project, publishing to `/docs`, GitHub Pages on
- The standalone host from `reference/integration/host.mock.js` and an empty district module with `load`, `enter`, `step`, `render`
- Port `reference/lookdev/world.js`. Load chunks around the player as they move, 3 ahead, dropping old ones
- Port terrain, water, light and fog from `look.js` and `scene.js`. Water level for the season, as in `03-world.md`
- Build the homestead from `places.json` `home`: house, kitchen, coop, duck house, pond and ghat, the gher and its dykes, the 18 beds, macha, palms, bamboo
- Homestead trees, bananas, houses and lanes elsewhere placed by the seeded hash in `scene.js`
- Walking, wading and swimming within 10 m of a bank, steps and slopes, the person rig and its poses
- Port `farm.js`: sow, water from pond or canal, weed, pick, the store. The clock runs; beds grow
- Camera: orthographic, 36 m of view height at home, leaning toward open ground
- HUD: place sign, score, state panel, chart window, keys, `tanziro.com`. The Today list
- Keyboard, and a touch stick with two buttons

## 2. Fireflies

**You can now:** play a whole day and night: let the ducks out, collect eggs, and after dusk creep along the field edge, fill your jar with fireflies and let them go on the beds the snails are eating. Sleep, wake to the morning report, close the tab and come back to the same farm.

- Night mood, the lamp, the jar light
- Fireflies as one `Points` draw, flashing by pattern, drifting round their corners. Sparse: a handful to a corner, under half lit at once
- Port `jonaki.js`: creep, sweep, the jar, tiring, slipping, letting go, the firefly card at home
- Larvae in the beds, snails at night, spray and what it does to the corners
- Ducks and hens: out, in, eggs, feeding; the jackal, civet and kite with their warnings
- Sleep, the farm running till dawn, the morning report
- Title, new run, pause, run ended and share card, past runs
- Port `save.js` and `run.js`: autosave every 20 s, resume where you were, export and import

## 3. Jobs that never end

**You can now:** ride the van to Dumuria, pick from the board, sell gourds to a hotel cook at the haat, climb a neighbour's palms for dab, cast a net in a pond at Beel Dakatia, and walk a farmer's ducks home before dark.

- Port `rng.js`, `generator.js`, `text.en.js` as they are. Do not rewrite the logic
- The pedal van on roads and lanes, close passes, knocks, repairs. Buses for places more than 2,200 m away by road: a 10 s cut
- Job board, job strip, stages, timers. The haat sale panel with haat day and the unsprayed bonus
- Play these types: haat, van, dab, pond, hash, jonaki. Filter the rest out of the offers until their milestone
- The climb, the cast and the herd from `skills.js`
- Haat shop: the tools in `TOOLS`, seeds, kura, fingerlings
- The chart, with routes and haat days
- Energy, meals, tea stalls

## 4. The bandh is broken

**You can now:** answer a breach at Surkhali in the rain, gather six neighbours, fill and pass sacks while the tide comes up, get the ducks to the high road and lift the fry from the gher, and read in the morning how much of the village you kept dry.

- Port `bandh.js` as it is
- The breach site from `places.json` `bandh`: the breach, the borrow pit, the high road, the gher, the river side
- The water tongue widening through the gap, the tide bar, sacks stacking in the gap
- The crew chain, with the button only while the crew is with you
- Storm mood, rain, wind
- Turn on `bandh` with all its twists

## 5. The seine and the sap

**You can now:** pull a seine through the big pond at Dumuria with a crew, keep the big rui and put the small ones back, and in winter hang pots on date palms at dusk, take them down at dawn and boil the sap into gur.

- Port `ber.js`: pace, slack, jumpers, the call, the sort
- The date palm round: pots, the night, collecting before the sun, the boil. Fog in the morning
- Turn on `ber` and `gachhi`

## 6. All of Khulna, all year

**You can now:** pick any season, start a run, and go anywhere in the district: the beel at Rudaghara, the old bazar at Kapilmuni, the island of Deluti, and row across the Shibsa to the trees at Nalian where the fireflies flash together.

- All 17 places, every job type at every place that can host it
- Seasons: the water level moves (`LEVEL`), salt in spring, drought, gasping fish, hyacinth, fog, all twists the generator can ask for
- A dingi for rivers and creeks; boats at the ghats; launches and trawlers on the Rupsha and Pasur
- Khulna city: Boro Bazar, the stations, the Rupsha ghat
- Firefly cards at every place, the album
- The motor van, diesel

## 7. Ready for Open Bengal

**You can now:** leave Khulna by the bus at Sonadanga or the Jashore road, come back, and find your farm grown on by the days you were away.

- Every part of `district.d.ts`: `contains()`, doors, `leave()`, `enter()` with the farm catching up a game day at a time, `save()` and `restore()` inside the host's save
- Doors from `reference/integration/doors.json`. In the standalone game, leaving shows a short "beyond Khulna" card and brings you back to the same door
- Money through `wallet`, energy and diesel through `needs`, storage keys under `khulna.`
- The good name barred-for-three-days rule behind a host flag, off in the standalone game

## 8. Sound, phone and finish

**You can now:** hear it, play it comfortably on a phone, and leave it to a friend.

- Music: generate with Suno through the built-in browser. Slow instrumentals rooted in the southwest: a dotara and flute morning, a night piece with crickets in it, a tense rain piece for the bandh. Crossfade, never loop under 2 minutes
- Sounds from open sources, with each licence in `handover/credits.md`: ducks, hens, crickets and frogs at night, the van's bell and chain, a net hitting water, sacks, rain, a launch horn on the Rupsha, the haat
- Phone layouts P1 to P6, safe areas, landscape prompt
- Settings screen, firefly flash speed, reduced motion, clear type, remapping
- Works offline after the first visit
- Share card saved as a PNG
- Detail levels and instancing up to the targets in `AGENTS.md`
- Credits screen from `handover/credits.md`

## 9. Test everything

Now, and only now.

- Port `reference/missions/test.mjs` and run it on the TypeScript version
- Unit tests for the farm, the night, the breach, the seine, the skills, saves, `geo.ts`
- Run the district inside the mock host's shape with a fake wallet and clock: a full job pays through `wallet.add()` and nothing else touches money
- Playwright: open, play 60 s, reload, resume, on desktop and phone sizes
- Check each line in the list below by playing
- Fix, balance, push

### Checklist for milestone 9

| Check | Pass |
|---|---|
| Ground you can enter | At least 70% of the frame, averaged over 5 min of play at each of 10 places, day and night |
| Sizes in game | Your pond about 30 x 22 m, the gher 44 x 32 m, the Rupsha at the Khulna ghats about 110 m wide, Dumuria to Chuknagar about 1,560 m by road |
| Fireflies | Sparse: at most 12 lit in any view at home on a monsoon night. A creeping player fills a 16 jar in under 3 min |
| Fairness | No danger costs anything with under 3 s of warning |
| Farm | A tended season earns more than a sprayed one in every season, by the bot and by hand |
| Endless | 200 jobs in a row by bot without a dead end |
| Saves | Kill the tab mid-job and mid-night: resume at the same place, same job, same jar |
| Away from Khulna | Leave for 3 game days through a door: the farm has grown, eggs are waiting, and the neighbour rule in 07-joining-open-bengal.md has kept the beds and birds alive |
| Storage blocked | The game still plays and says it cannot save |
| Speed | 60 fps on a mid-range phone, targets in `AGENTS.md` |
| Watermark | On every screen, never covered |
| Browsers | Chrome, Safari, Firefox, Edge; Android Chrome, iPhone Safari |

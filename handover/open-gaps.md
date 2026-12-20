# Open gaps

Read this before trusting any number in the handover. Codex and the owner both plan around it.

| Gap | What to do |
|---|---|
| No number has been played by a person. The bots say the farm, the night, the breach and the seine are balanced the right way round; whether they are fun is unknown | Balance in the last milestone, by hand |
| How fast a firefly night feels: 16 in the jar, 9 to a corner, 90 s before they tire | Play it in milestone 2 and move `NIGHT` and `FIREFLY` first. The owner asked for sparse fireflies; keep them sparse and tune the jar and the timers instead |
| Firefly larvae guarding beds is a game abstraction. Real larvae do eat snails, and are studied as biocontrol for apple snails, but how much one release protects a bed is invented | Keep it a game rule; do not present it as farming advice |
| Which firefly species live in the Khulna fields, and their real flash patterns, were not researched. The place patterns (double, slow, wave, triple, ember, tree) are invented. Pages about a "Sundarbans firefly sanctuary" and *Pteroptyx* trees at the forest edge were low-quality and unconfirmed | Nalian's synchronous tree is a game choice. Do not name a species in the game |
| Haat weekdays in `places.json` (`haatDays`) are invented | Ask someone from Dumuria, or leave them: nothing breaks |
| Prices are from news reports of Dumuria and Khulna markets in 2024 to 2026, rounded. Coconut, gur, fish and tool prices are estimates | Fine for a game; adjust in `PRICE` and `TOOLS` |
| Sap to gur: the game uses 8 litres a kg; one report says 5 | Keep 8 unless the boiling feels too long |
| The gher dykes are drawn as a regular grid (26 to 44 m cells, 6 m dykes) where the bake found gher water; real ghers are irregular and the dykes about 1.7 m wide in real metres | The map is final. If a place looks too tidy, vary props, not the map |
| Land heights are made, not measured: the delta is flat and no usable elevation exists at this scale. The bandh crest at 3.4 m and its 5 m width are the same everywhere | Final for the game |
| Breach sites, borrow pits and high roads are picked by the bake along the bandh at polder places; they are not real breach locations | Never name a real breach or a real year in the game |
| Water depth comes from the distance to the bank, not from soundings | Fine for wading and swimming rules |
| The district boundary is Overture's; at the Sundarbans edge it follows the land cover. Some islands of the reserve may be playable | Mark any such island off-limits by hand if one shows up in play |
| The homestead sits 220 m off Sahas's lens centre, where 1 game m is about 8 real m | It is laid out in game metres; only `geo.js` distances near it are affected, and those are right |
| Bangla text: place names come from Overture and Banglapedia spellings and were not checked by a reader from Khulna. `text.en.js` has no Bangla twin yet | Have a native reader check `places.json` `bn` before release; add `text.bn.js` with the same keys |
| Door destinations (which buses leave Sonadanga, which trains leave Khulna station) were not checked | They are one line of text each in `doors.json` |
| Twists that change movement (fog, hot sun, weak tyre, busy road, wasps, tall palms, a dog, the main road, cold night) are written in `05-jobs-and-saves.md` but not in the reference code | Build them in the sim as written; the generator already offers them |
| The dingi hire price, the motor van's diesel use and the bus fare are invented | Tune in `CARE` and `TOOLS` |
| Open Bengal has no contract of its own yet. This handover follows the one the Chittagong handover proposed | If Open Bengal's differs, only `src/district/host-bridge.ts` changes |
| Raw date sap and Nipah: the game only ever boils sap into gur, and pots wear bamboo skirts | Never show anyone drinking raw sap, even as flavour |
| Music and sounds are not included | Milestone 8 |

# The game

You keep a homestead (bari) at Sahas, in the farmland of Dumuria, Khulna: a mud house, a pond, a small gher with beds on its dykes, eight ducks, six hens, ten coconut palms and four date palms. By day you tend it and take jobs from the boards at the haats and villages around. At night you walk the field edges with a jar, carry fireflies to the beds the snails are eating, and let them go, so their young guard the crops. The run ends when your good name is gone.

## The loop

1. **Morning.** The farm has worked through the night: eggs to collect, beds ready or dry, fish gasping, a jackal's tracks. The Today list shows what needs you. Nothing forces you to do it.
2. **Choose.** Every job board offers three jobs: calm, fair, bold. New ones after every job and every morning. You can also just farm.
3. **Do the hard part well.** Each job is one skill: selling to order, climbing a palm, casting a net, walking ducks home, carrying fireflies, holding a breached bandh, pulling a seine, hanging sap pots. Doing it well pays more and grows the streak.
4. **Night.** Fireflies come out 20 minutes after sunset, peak 90 minutes later and fade by about 01:00. Carry them to your beds or a neighbour's. Then sleep: the farm runs till dawn.

Nobody has to take a job: the whole district is open.

## The day and the year

- 1 game minute = 1 real second. A day is 24 real minutes. You wake at sunrise; after 21:00 the house offers sleep.
- A season is six game days. The run starts in the season the player picks and turns winter, spring, monsoon, autumn.
- Sunrise and sunset by season are in `CLOCK.sun`. Monsoon dark comes at 18:45, winter at 17:20.

## The homestead

Laid out in `places.json` under `home`: house, kitchen hut, hen coop, duck house, haystack, rain tank, van, gate, yard, the pond (30 x 22 m) with its ghat, the gher (44 x 32 m) with 18 beds on its dykes and in the yard, two macha trellises, 10 coconut palms, 4 date palms, a bamboo clump, a field to the south and 5 firefly corners.

| Thing | What you do | What goes wrong |
|---|---|---|
| Beds | Sow, water, weed, pick. Each crop has seasons, days to the first pick, a window before it is overgrown, and a number of picks: `CROPS` | Dry for 1.5 days kills it. Canal water in spring carries salt. Snails eat a share each night |
| Pond | Water the beds from it with a kolshi (15 litres, half a bed's day). Cast for fish. Stock fingerlings | Shrinks in the dry months; below a quarter it gets salty. Full of fish after a hot night, they gasp at dawn: beat the water before 08:20 |
| Ducks | Out to the pond or through the beds by day, in by dusk. They lay about one egg in two days | Out after dark: a jackal. A civet at an open coop |
| Hens | Eggs, and broody hens hatch chicks after 8 days | Kites take chicks by day: shoo within 25 m |
| Coconut palms | A bunch is dab (green, for the water) at 14 to 17 days, narkel (ripe) at 22 to 25, falls at 26 | Overripe bunches fall and crack |
| Date palms (winter) | Shave the cut and hang a pot at dusk, take it down at dawn, boil 8 litres of sap into 1 kg of patali gur | Sap sours a quarter an hour once the sun is up |

`reference/missions/farm.js` runs all of this as plain data. Port it as it is.

## Fireflies on your land

This is what the game is about, so it gets the care.

- Each corner (patch) has a health from 0 to 1. Tonight's fireflies there = season x health x area x 0.1 a square metre. Your five corners start at health 0.45: about 45 on a monsoon night, 4 in winter.
- **Spray** kills every snail on a bed for three days, and knocks 30% off the health of every corner within 20 m. A bright light within 15 m halves a corner. Both show only as fewer lights on the following nights.
- **Letting fireflies go on a bed** raises the health of the corner they came from (1/200 each) and leaves larvae in the bed: one larva's worth for every 6 fireflies, fading 6% a day. Larvae protect a bed from 85% of snail damage at full strength. Ducks walked through the beds protect 60% for that day. Spray protects fully and costs the fireflies.
- The bot test played whole seasons three ways. Tending (water, weed, fireflies, ducks) earned Tk 2,866 in a winter and Tk 1,404 in a monsoon; spraying earned Tk 1,166 and Tk 419; doing little earned Tk 902 and Tk 856. Over a monsoon the tended land went from 49 to 71 fireflies a night; the sprayed land fell from 25 to 22.

### The night walk

`reference/missions/jonaki.js`. Fireflies drift around their corner and flash in the place's pattern: single, double, triple, slow, flicker, wave, ember, or a whole tree at once at Nalian.

| Rule | Number |
|---|---|
| Catch | Hold E to sweep the jar. A lit firefly within 1.3 m is caught 80% of the time; one that just went dark, 50% for 0.35 s |
| Creep | Walk under 1.3 m/s. Faster, and fireflies within 4 m go dark for 5 s |
| Lamp | Lights 7 m and spooks every firefly in it. Off by default at night |
| Jar | 16 to start, 26, 36, 46 with upgrades |
| Tired | A firefly held over 90 s is tired: worth half when let go. Over 150 s it slips out |
| Let go | Within 3 m of a bed. R |
| A card | Stand still 3 s with the lamp off within 10 m of a place's firefly corner and watch 12 flashes: you have its card for good |

Several fireflies in the jar make a little light (the jar light). It shows the path without spooking anything, so you can walk the ail at night without the lamp.

## The skills

| Skill | Job | How it plays | File |
|---|---|---|---|
| Climb | Coconuts | The trunk sways. Press the hand (A, D) while it leans in. A miss slips you back 0.6 m. At the top, cut a bunch: lower it on the rope (3 s, whole) or drop it (0.5 s, 35% crack) | `skills.js` |
| Cast | Cast the net | Hold E: the net swings. Let go near the top of the swing and it opens wide. Bubbles show where fish are. Small fish go back | `skills.js` |
| Herd | Ducks home | Ducks follow within 6 m while you walk. Run and they scatter for 4 s. After dusk a jackal comes in 30 s | `skills.js` |
| Night | Fireflies tonight | Above | `jonaki.js` |
| Breach | The bandh is broken | Fill sacks at the borrow pit, carry, lay them in the gap while the tide rises. With the crew aboard, they pass sacks hand to hand. Leave the pit to move the ducks to the high road or lift the fry from the gher, or lose them | `bandh.js` |
| Seine | Pull the seine | Walk your end of the net through the pond at an even pace. Too fast and it lifts; too slow and fish jump the float line. Call the crew to lift the floats when a big rui runs at them. Then sort: keep the big, put the small back alive inside 40 s | `ber.js` |

## Controls

| Action | Keyboard and mouse | Touch | Gamepad |
|---|---|---|---|
| Move, steer the van, row | WASD or arrows | Left stick | Left stick |
| Do the thing in front of you (pick, sow, sweep the jar, fill a sack, cast) | E, hold where it says Hold | Big action button | A |
| Second action (carry, haul in, call the crew) | F | Second button | B |
| Let fireflies go, rope or drop, reroll offers | R | Shown on its panel | X |
| Hands on the palm | A and D | Left and right buttons | LB, RB |
| Run (scatters ducks, spooks fireflies) | Shift | Push the stick to the edge | Left stick click |
| Lamp | L | Lamp button | Y |
| Bell on the van, clap to call ducks | Space | Bell button | Right stick click |
| Today list | Tab | Tap the list tab | View |
| Job board, when at one | J | Tap the board | Y at a board |
| Chart | M | Map button | View, hold |
| Pause | Esc | Pause | Menu |

## What is in the way

**Fairness rule.** Every danger can be seen for at least 3 seconds before it costs anything. A jackal shows as a tag at the screen edge before it reaches a duck; a rising tide shows on the Tide bar; a van coming the other way is on the road for 3 s at your closing speed.

**Close pass.** Pass a moving van, bus or easybike on the road by a narrow margin at speed: 40 to 100 points times your streak, with a small `+60 Close pass` tag.

| Danger | Where, when | What it costs | How you see it coming |
|---|---|---|---|
| Snails | Beds, every night; worst in monsoon (45% of a pick unprotected) | Crop | The bed panel shows the share eaten; apple snails on the bed edge at dusk |
| Salt | Canal water in spring, a low pond | Crop dies over 30% salt | Salt bar on the bed |
| Dry | Spring above all | A bed dead after 1.5 dry days | Water bar on the bed, "beds dry" on Today |
| Jackal | Ducks out after dark, herding at dusk | A duck | Edge tag 30 m off, eyes in the reeds |
| Civet | An open coop at night | A hen | Today says "Shut the coop" from dusk |
| Kite | Chicks by day | A chick | Its shadow circles for 4 s first |
| Gasping fish | Dawn after a hot night with a full pond | A tenth of the fish | Fish at the surface from first light |
| The tide at a breach | The bandh job | The village floods, a mark | Tide bar, the water tongue widening |
| Traffic | Main roads, towns | Van damage | 3 s rule |
| Tiredness | Energy | Half pace | Energy bar blinks at 20% |

## What a pickup changes

| With you | Now you can | Goes when |
|---|---|---|
| Neighbours at a bandh (the crew) | **Chain**: they pass sacks hand to hand from the pit; you only fill. Without them the breach is lost | The job ends |
| A crew at the seine | **Call**: they lift the float line for 2 s when a big fish runs | The job ends |
| Ducks following you | **Graze**: walk them through the beds and they clear snails for a day | You pen them |
| Fireflies in the jar | **Jar light**: see the path at night without the lamp | You let them go, or they slip |
| A motor van (bought) | Twice the speed, longer jobs in reach, but it needs diesel | Never |

## Staying alive

| Need | Full to empty | When it is empty | Fill it at |
|---|---|---|---|
| Energy | 16 game hours of work | You move at half pace | A meal at home from your own store, a meal at a hotel (Tk 60), tea and a snack at any stall (Tk 15), sleep |
| Water in hand | One kolshi, 15 litres; two with the bhar | You cannot water | Pond, canal, rain tank |
| Van | 8 hard knocks | You push it at walking pace | Repair at any haat, Tk 250 |
| Money | Starts at Tk 800 | Nothing to buy seed, feed or a bus | Jobs and the haat |

## Losing

Your good name has three marks. A failed big job, or a buyer's order you took and did not bring, costs one. With none left no buyer in Khulna will deal with you, and the run ends at home with the share card: score, days, the best night of fireflies on your land, and the cards you found. Firefly cards are kept across runs.

## Picked at the start

| Choice | What it changes |
|---|---|
| Who you are: a woman (sari, the end over her head) or a man (lungi, vest, gamchha) | Clothes only. Same skills |
| The starting season | Monsoon starts with fireflies and snails both at their height. Winter starts with tomatoes, beans and date sap, and almost no fireflies. Spring is salt and drought. Autumn is the bandh season |
| Jackals and kites on or off | Off for a gentler run |
| Seed | Same seed, same offers, same farm events |

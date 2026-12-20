# Endless jobs, the farm and saves

Port `reference/missions` to TypeScript without changing its logic. It has no dependencies and no browser calls except in `save.js`.

| File | What |
|---|---|
| `rng.js` | Seeded random numbers |
| `tuning.js` | Every number |
| `farm.js` | The homestead: beds, crops, water, salt, snails, fowl, pond, palms, dates, fireflies on your land, the Today list |
| `jonaki.js` | A firefly night as plain data: drifting, flashing, the jar, tiring, letting go, cards |
| `bandh.js` | A breach: tide, flow, erosion, sacks, the crew chain, ducks and fry |
| `ber.js` | A seine sweep and the sort |
| `skills.js` | The climb, the cast, the herd |
| `generator.js` | Makes three offers for any place, for ever |
| `run.js` | Takes a job through its stages, scores, pays, buys, loses marks, ends; drives the farm clock |
| `save.js` | Autosave, resume, past runs, the firefly album, export |
| `text.en.js` | Every line of job text |
| `bots.js` | Simple players for the balance test |
| `test.mjs` | The last milestone |

The test checked 6,528 offers at all 17 places, in every season, at four times of day and eight depths, and played 14,350 jobs, 7,809 of them big, with no dead end, at 0.1 ms a job. It played firefly nights, breaches, seines and whole seasons on the farm with bots that play well and badly, read the map to check that every board, pond, palm, bed, breach and duck walk is where it should be in every season, and checked the Open Bengal seam. How any of it feels to play is untested.

## How a job is made

Seed + job number + place + slot gives the same offer every time. So a resumed run, or a friend typing the same seed, gets the same jobs.

1. Pick a type that suits the slot (calm, fair or bold), the hour and the season. Recent types are rare.
2. Pick a place that can host it, from what its entry in `places.json` has. Nearer is likelier, the last five are skipped, a place without its firefly card is twice as likely, and home is never a neighbour's job.
3. Add up to three twists that fit the season and the heat.
4. Check time and reward. Any failure, try again; after 40 tries, a van load to the nearest haat, which always exists.

The first board is the same for everyone: sell 2 bottle gourds and 4 hen eggs at Dumuria (Tk 250), 16 dab from 4 palms at Kharnia (Tk 580), and 13 kg from a pond at Beel Dakatia (Tk 600).

Heat climbs quickly at first and flattens: 1.0 at the start, 2.3 by job 10, 3.1 by job 30, never over 4.6. Every fifth job is easier.

| Type | Shape | From job | Hours | Seasons |
|---|---|---|---|---|
| `haat` | Home, harvest what is short, load; ride; sell to the buyer | 1 | 05:00 to 15:00 | All |
| `van` | Load a neighbour's goods, ride, unload at a haat | 2 | 06:00 to 17:00 | All |
| `dab` | Ride; climb 3 to 6 palms; hand over | 1 | 05:00 to 13:00 | All |
| `pond` | Ride; cast for the weight asked, small ones back; hand over | 1 | 05:00 to 17:00 | All |
| `hash` | Ride; walk 12 to 34 ducks from the beel to their pen | 3 | 14:00 to 16:30 | All |
| `jonaki` | Ride; at night carry fireflies to a farmer's beds | 2 | 15:00 to 22:00 | Spring, monsoon, autumn |
| `gachhi` | Ride; pots up at dusk; sleep; pots down at dawn; boil | 2 | 13:00 to 17:30 | Winter |
| `bandh`, big | Ride or bus; meet 4 to 8 neighbours; hold the breach till the tide turns; thank them | 3 | Any | All, most in autumn and monsoon |
| `ber`, big | Ride; meet 4 to 6 neighbours; pull the seine; sort; thank them | 2 | 06:00 to 15:00 | All, least in monsoon |

The bold offer is a big one whenever one can be made. It may be anywhere in the district, never in the last three areas it was in. The calm haat offer asks only for what is already in your store.

| Twist | Jobs | What it does |
|---|---|---|
| Haat day | haat, van | Prices × 1.15, a busier road |
| Wants it unsprayed | haat | Unsprayed produce from your store pays × 1.2; sprayed does not count |
| Rain | most | Lanes slow the van by a third; mud; fireflies stay low |
| Hot sun | haat, dab, ber | Energy runs down twice as fast out of shade |
| Fog | van, gachhi, haat | 40 m of sight, bells on vans |
| Weak tyre, busy road | haat, van | A flat after 2 knocks; traffic doubled |
| Wind | dab, jonaki, bandh | The palm's lean window is 30% shorter; fireflies drift faster; rain at the breach |
| Wasps in the crown, tall palms | dab | A wasp nest to cut round; 14 m palms |
| Hyacinth | pond, ber | Mats that snag the net |
| Fish at the surface | pond | Fish gasping at dawn: the catch is easy if you beat the water first |
| Big rui, soft deep mud | ber | More jumpers; your end walks at 70% |
| A jackal about, a dog that barks, across the main road | hash | Dusk danger; scatters; a road to cross with the flock |
| Full moon, a bright bulb | jonaki | Flashes harder to see; one corner stays dark |
| Cold night | gachhi | More sap, later sunrise |
| Spring tide, at night, strong current, a second crack | bandh | Higher water; the lamp only; faster erosion; a second gap opens halfway |

## Getting there

A place up to 2,200 m away by road starts with a ride on the van. Further than that, the bus takes you there in a 10 s cut, the van on its roof. With the motor van, rides are twice as fast and use diesel.

## Stages

| `kind` | Done when |
|---|---|
| `drive` | You stop within 8 m of the board there |
| `transfer` | The cut ends |
| `gather` | Everything in `p.items` is on the van: harvested if `p.short`, loaded from the store |
| `sell` | You hand over at the haat. Pay is what the items are worth, with haat day and unsprayed bonuses |
| `load`, `unload` | The load is on, or off, the van |
| `climb` | All the palms in `p.palms` are done |
| `cast` | `p.kg` kept |
| `herd` | Every duck is in the pen, or the dark has come |
| `jonaki` | `p.n` fireflies let go on the farmer's beds, or the night is over |
| `pots`, `collect`, `boil` | All pots hung; all pots down; the gur is made |
| `sleep` | Sunrise |
| `board` | The crew is with you. This is what unlocks the chain and the call |
| `hold` | `breachResult()` says the tide has turned |
| `sweep`, `sort` | The net is through; the sort is done or the 40 s are up |
| `deliver` | You hand over, or thank the crew |

## Score and pay

- Pay and score come from the expected time: Tk 55 a game minute and 70 points a minute, both raised by heat, big jobs × 1.5. Pay is rounded to Tk 10.
- `complete()` takes how well the hard part went, 0 to 1. Late is half.
- On top: 10 points a kg, 6 a firefly let go, 4 a sack laid, 3 a piece sold, 500 a new card.
- Streak 1 to 3. A job done well adds 0.1 (0.2 for a big one), a close pass 0.01, a failed job takes 0.3.
- A failed big job, or a buyer's order you took and did not bring, costs a mark. Three marks end the run.

## The balance the bots found

None of this has been played by a person.

| Test | Result |
|---|---|
| Firefly night, a 21 target from 9 a corner | Creeping, letting go before they tire: 24 let go. Running with the lamp: 0. Filling the jar to the top every time: 15.8, with 6.8 tired |
| The breach | Standing still keeps 31% dry, never wins. Alone, 34%. With the crew chain, 79%, wins 67%. Chain and leaving to save the ducks and fry, 69%, wins 48%, saves all 8 ducks and the fry |
| The seine | Slow and even: 70 kg kept, always wins. Never calling the crew: 43 kg, wins 68%. Rushing: 3 kg. No crew: 3 kg |
| A season at home | Tending beats spraying in every season (winter Tk 2,866 to 1,166; monsoon Tk 1,404 to 419) and beats doing little (Tk 902, 856) |

## The farm and time

- `run.wait(minutes)` runs the farm: growth at dawn, eggs, ponds drying, snails at night, fireflies at dusk, predators. `run.sleep()` runs it to sunrise.
- While a job runs, the farm runs too. A night job away means your own ducks need shutting in first: Today says so from 16:00.
- The game clock never comes from `Date`. A closed tab stops the clock; nothing grows while the game is closed.

## Saves

- `makeSaves(storage, 'khulna')`. In the standalone game the host's storage adds `jonaki.` in front; inside Open Bengal, Open Bengal's prefix.
- Two slots, newest wins; a torn write falls back to the other. Autosave every 20 s and after every stage.
- Past runs: the best 50. The firefly album under `khulna.cards`: kept across runs, so a new run starts with the cards you already found.
- Export and import as one text string. Import adds runs and cards, never removes any.
- Full storage drops the older half of past runs and tries again. No storage at all: the game plays and says it cannot save.

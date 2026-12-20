# Built to join Open Bengal

Jonaki is a game on its own now. Later the owner will put Khulna into Open Bengal (মুক্ত বাংলা), his open world of the region, as one district. Build it so that takes an afternoon, not a rewrite.

Open Bengal had no contract yet when this was written. The Chittagong handover (game-stack/chittagong, High Water) proposed one; this file follows it exactly, so one Open Bengal host can run both. Where Khulna needs more, it adds optional parts only. If Open Bengal's own rules disagree later, theirs win and only `src/district/host-bridge.ts` changes.

## The rule

Khulna is a **district module**. A **host** runs it. In this repo the host is small and standalone (`src/host/`); in Open Bengal the host is Open Bengal. The two meet only through `reference/integration/district.d.ts`.

```
src/host/        the standalone host: renderer, loop, wallet, needs, clock, storage, input, title and run screens
src/district/    everything about Khulna: world, homestead, farm, jobs, the skills, HUD, district screens
```

- Nothing in `src/district` imports from `src/host`. A lint rule checks it in the last milestone.
- The district never creates a renderer, a loop, a wallet, a clock or a storage of its own. It asks the host.
- `src/district/jobs`, `src/district/farm` and the skills never import Three.js. They are the same plain code as `reference/missions`.

## Who owns what

| Thing | Owner | Why |
|---|---|---|
| Renderer, loop at 60 Hz, input actions, audio mixer | Host | One of each in the whole game |
| Money, energy, diesel | Host | The player carries them from district to district |
| Game clock, the tide phase, the season | Host | One time of day and one tide along the whole coast. If the host gives no season, the district counts six days a season from the start |
| The run, past runs, the share card | Host | In Open Bengal a run is bigger than Khulna |
| The homestead, the farm, jobs, offers, streak, the good name, tools, the firefly album | District | They only make sense here |
| District HUD parts and screens (board, Today, beds, jar, crew, sort, sap, chart of Khulna) | District, drawn into `host.uiRoot` | |
| `tanziro.com` | Host, above everything | So no district can cover it |

## The player

Open Bengal keeps one person through the whole game; only the clothes change with the role. So:

- The player model is the jointed person from the shared kit (`lower_stand`, `lower_sit`, `leg_l`, `leg_r`, `torso`, `head`, `arm_l`, `arm_r`, sockets `hand_l` and `hand_r`), as in every game-stack district. Poses are turns of those joints in code, never baked animation, so the host's person can play them.
- Khulna's clothes are an outfit, not a model: `khulna-farmer` (sari with the end over the head, or lungi, vest and gamchha) and `khulna-night` (the same, with the jar in `hand_l`). Their colours are in `handover/tools/models/khulna.py` `dress()`. The district asks the host to wear them on `enter()` and gives them back on `leave()`.
- Woman or man is the host's choice, not the district's.

## Places and doors

- Every handover of position is in longitude and latitude. Each side turns them into its own metres: Khulna with `reference/lookdev/geo.js`, Open Bengal with its own projection.
- The map covers about 89.20 to 89.70 east and 22.28 to 23.02 north, but only Khulna district is played: ask `district.contains(at)`, which turns the point into game metres and checks the ground id is under 128. Inside, the host draws nothing of its own ground.
- Eight doors in `reference/integration/doors.json`. Four roads at the district edge: the Jashore road north, the Satkhira road west, over the Rupsha bridge to Bagerhat, Terokhada and the Gopalganj road. The Pasur south to Mongla by water. And three stations in Khulna city: Sonadanga bus terminal, Khulna railway station, the Rupsha ghat. Open Bengal moves people by bus or truck between districts, so the stations are where most players will leave.
- Leaving through a door emits `district:leave` with the door and a LonLat; arriving calls `enter(at, doorId)`.
- Khulna is at 1 : 10 between places and about 1 : 3.3 at them. Open Bengal will be at its own scale. Do not try to match them at the seam: the door is a short fade, and the player comes out at the right real place.

## Files and names

- Every file Khulna loads lives under `public/khulna/` and is fetched with `host.assets.url('khulna/...')`. Lower case, no spaces. This handover already keeps the world and models there.
- Storage keys start with the district id: `khulna.run.a`, `khulna.run.b`, `khulna.cards`. The host adds its own prefix in front (`jonaki.` standalone).
- CSS: every rule of Khulna's UI sits under `.khulna`. Events are named `district:`, `job:`, `name:`, `farm:`, `card:`.
- Three.js 0.187.0 in both. If Open Bengal moves to a newer one, Khulna follows; it uses nothing exotic.
- Season names are the same four everywhere: winter, spring, monsoon, autumn.

## The homestead while you are away

This is the one thing other districts do not have: a farm that keeps living.

- On `leave()` the district notes the game minute. On `enter()` it runs `passTime()` for the minutes since, one game day at a time, and emits `farm:report` with what happened.
- **The neighbour rule.** While the player is outside Khulna, a neighbour does the least: pens the ducks and shuts the coop at dusk, lets the ducks out at dawn, collects the eggs into the store, and waters any bed below 20% from the pond once a day. Nothing is picked, sold or sprayed. So a long trip costs overgrown beds and a tired pond, never dead birds.
- `passTime(F, minutes, { away: true })` in `farm.js` does exactly this; `test.mjs` section 12 leaves the farm for 3 days in every season and loses nothing. Without it the same test loses 12 birds and 36 beds.
- Inside Khulna, away from home, the farm runs as normal: no neighbour.

## What changes inside Open Bengal

| In the standalone game | Inside Open Bengal |
|---|---|
| Three marks on your good name end the run | Three marks bar you from Khulna jobs for 3 game days. The homestead stays yours, and the good name comes back with no marks after that. The Open Bengal run goes on |
| You start at your homestead at Sahas | You start wherever Open Bengal brings you in. The homestead is still at Sahas and the first visit there starts the farm |
| Money starts at Tk 800 | The host's wallet. Khulna only pays and charges through `wallet.add()` and `wallet.spend()` |
| Title, new run, past runs, pause | Open Bengal's own. Khulna keeps only its own screens |
| The firefly album | Kept by the district under `khulna.cards`; the host may show it in its own collection |

## The save

`district.save()` returns plain JSON: the farm, the job, its stage, the live skill state, streak, marks, tools, cards, recent places, the minute of the last leave, and `safePose` as a LonLat. Under 60 KB. The host stores it inside its own save and gives it back with `restore()` before `enter()`. The standalone host stores it in two slots as `save.js` does.

## Checks for the last milestone

- Run the district inside `reference/integration/host.mock.js`'s shape with a fake wallet and clock: a full job pays through `wallet.add()` and nothing else touches money.
- Leave through every door and come back: same place, same job, the farm caught up.
- Leave for 3 game days: no bird lost, no bed dead, the eggs in the store.
- Kill the tab inside the district: the host's save brings Khulna back as it was.
- `test.mjs` section 11 checks `geo.js` against the bake and every door's longitude and latitude against its game point.

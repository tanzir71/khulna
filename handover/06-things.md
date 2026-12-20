# People, vans, boats and animals

Starting numbers, not playtested. Jobs use the copy in `reference/missions/tuning.js`.

## What you can drive or be

| Name | Model | Speed m/s | Turn deg/s | To 90% s | Carries | From | One thing about it |
|---|---|---|---|---|---|---|---|
| On foot | `farmer_woman`, `farmer_man` | walk 1.6, creep 1.0, run 3.2 | 360 | 0.3 | A kolshi, a jar, a bunch of dab | Start | The only way to catch fireflies, climb, herd or cast |
| Swimming | same | 1.0 | 180 | 1.0 | Nothing | Start | Ponds and ghers within 10 m of a bank. Your jar stays on the bank |
| Pedal van (van gari) | `van` | 5.2 average, 6.5 top | 70 | 4 | 6 cargo sockets, a crew of 2 on the flatbed | Start | Free, quiet, and a bell. Slow on mud |
| Motor van (nosimon) | `nosimon` | 9 average, 11 top | 60 | 3 | The same | Haat shop, Tk 8,000 | Twice as fast; diesel 1.4% of a tank a 100 m; loud, so it spooks fireflies within 30 m |
| Dingi | `dingi` | 3.4 | 50 | 3 | Seat and 2 cargo | A ghat, by hire Tk 40 | Rivers, creeks and beels in the monsoon. The only way to Nalian's trees |
| Bus | `bus` | A 10 s cut | | | You and your van on the roof | Any bus counter | Places more than 2,200 m by road |

## How it moves

- **On foot:** turns on the spot; steps up 0.5 m; slopes over 35 degrees stop you. In water over 1 m deep you swim. On a dyke top under 2 m wide you walk at 80%.
- **Vans:** a three-wheeler with the turning circle of one: 4 m. Lanes slow you to 70%, mud in the rain to 50%. A knock (a post, a tree, another van over 2 m/s) costs one of 8 hits; at 0 you push. Reverse always works. Dyke tops under 2 m wide refuse the van with a sign.
- **Dingi:** drifts with the current on rivers (up to 0.6 m/s on the Rupsha and Pasur, by the tide), and grounds softly 1.5 m from a bank. Step out at any ghat.
- **Climbing:** see `01-game.md`. The palm leans in on a 1.6 s cycle; the grip window is 0.28 s.

## Animals

| Animal | Model | What it does |
|---|---|---|
| Duck (Khaki Campbell) | `duck`, `duckling` | Out by day to the pond and the beds, in by dusk. Lays about one egg in two days. Eats snails |
| Hen and rooster | `hen`, `rooster`, `chick` | Round the yard; broody after 8 days, 8 chicks in 3 |
| Jackal | `jackal` | After dark at the reed edge. Takes a duck that is out. Shoo by walking at it with the lamp |
| Civet | `civet` | Takes a hen from an open coop at night |
| Black kite | `kite_bird` | By day, circles for 4 s, then takes a chick. Shoo within 25 m |
| Apple snail | `apple_snail` | On bed edges at dusk, more in the monsoon. Eggs pink on the stems |
| Goat | `goat` | Neighbours' goats on the lanes; walk round them |
| Firefly | Points, not a model | See `04-look-and-ui.md` |

## What to dodge

| Hazard | Where, when | What it does | How you see it coming |
|---|---|---|---|
| Vans, easybikes, buses | Roads, towns, more on haat days | A knock | 3 s at closing speed; bells and horns |
| Goats and cattle | Lanes | Block the lane until you go round | Always in view at rest |
| Mud | Lanes in the rain | Half speed for vans | Darker lane colour |
| Hyacinth mats | Ponds and creeks in the monsoon and autumn | Snags the net and the dingi | Floating green mats |
| Fast water at a breach | The bandh job | Pulls you towards the gap if you stand in the tongue | The water tongue and its ripples |

## Traffic

- Vans, easybikes and nosimons on roads and lanes; buses on main roads only. Count by kind of road: 2 a km on lanes, 6 on roads, 10 on main roads, double on haat days and in towns.
- Launches and trawlers on the Rupsha, Pasur and Shibsa along `rivers.json`, 1 a km.
- Spawn 120 m outside the view, remove 200 m outside. Never spawn inside the view.
- People on foot at every place: sellers at the haat, a tea stall keeper, farmers in the fields. Faces in `face_*` sprites are the same people.

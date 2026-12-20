# World

Baked from real data: ESA WorldCover land cover, JRC surface water, and Overture Maps (with OpenStreetMap) roads, water, district boundary and places. **Do not regenerate it.** The scripts that made it are in `handover/tools/map` for the record; rerunning them downloads about 1 GB and gives slightly different ghers.

## Scale

- **Between places, 1 game metre = 10 real metres. At each of the 17 places a lens opens the map up to about 1 : 3.3 at its centre** and gives the room back by its edge (up to 700 m out). x runs east, z runs south, (0, 0) is the north-west corner at 89.20 E, 23.02 N.
- The map is 5,120 x 8,192 game metres: Khulna district from Phultala in the north to Koyra and the Sundarbans edge in the south.
- `reference/lookdev/geo.js` turns game metres into longitude and latitude and back, and gives the scale at any point. Use it for every real distance you show.
- The homestead is not at the centre of Sahas's lens: it sits 220 m off it, where 1 game m is about 8 real m. It is laid out in game metres, so this changes nothing you build.

| Place | In game |
|---|---|
| Your pond, your gher | 30 x 22 m, 44 x 32 m |
| The Rupsha at the Khulna ghats | about 110 m across |
| The Shibsa at Nalian, the Pasur at Chalna | 300 to 400 m across, rowed in a dingi |
| Sahas to Dumuria, to Chuknagar, to Khulna by road | 790 m, 2,030 m, 2,560 m |
| Dumuria to Chuknagar by road | 1,560 m |

## Files in `public/khulna/world`

| File | What |
|---|---|
| `manifest.json` | Size, chunk size, cells, planes, ground ids, scale and the `lens` block that `geo.js` reads |
| `chunks/{i}_{j}.gz` | 5 x 8 chunks of 1,024 m. gzip of 4 planes of 258 x 258 bytes |
| `places.json` | The 17 places with everything a job needs, and the homestead |
| `roads.json` | 1,812 polylines, `{ c: 'main' | 'road' | 'lane', p: [[x, z], ...] }` |
| `routes.json` | Road routes between places, keyed `"a-b"` by place id with the smaller first. Reverse the line for b to a |
| `rivers.json` | Named rivers for labels and launches: Rupsha, Kopotakkho, Pasur, Shibsa, `{ en, bn, lines }` |

### Chunk planes

Each chunk is 256 cells of 4 m with one cell of gutter on each side, so 258 x 258. Byte `p * 258 * 258 + (row + 1) * 258 + col + 1` is cell (col, row) of plane p.

| Plane | Byte means |
|---|---|
| 0 `dry` | Signed metres to the water edge in the dry season, + 128. Above 0 is water |
| 1 `flood` | The same in the monsoon |
| 2 `ground` | Ground id. 128 and over: drawn, never entered |
| 3 `height` | Land height in 0.1 m steps |

The water edge for a season is `dry + (flood - dry) x level`, with level winter 0, spring 0.15, autumn 0.55, monsoon 1. Sample bilinearly, as `edge()` in `reference/lookdev/world.js`.

| Ground id | What |
|---|---|
| 1 | Field |
| 2 | Homestead trees: bamboo, banana, mango, betel, coconut |
| 3 | Mangrove |
| 4 | Town |
| 5 | Grass |
| 6 | Mudflat |
| 7 | Bandh, the embankment |
| 8 | Beel bed: dry in winter, a lake in the monsoon |
| 9 | Nipa (golpata) bank |
| 10 | Gher dyke |

Heights are made, not measured, because the delta is flat: field 0.8 m, homestead mounds and towns 1.6 m, gher dykes 1.2 m, the bandh a flat crest 3.4 m up and about 5 m across, and 0 for land the monsoon floods.

### `places.json`

Every place has `key`, `id`, `en`, `bn`, `spot` (one line for the place sign), `kind`, `x`, `z`, `r` (its lens radius), `road` (where the van stops), `board` (the job board), `links` (road metres to every other place), and the things it can host:

| Field | What | Used by |
|---|---|---|
| `haat`, `haatDays` | The haat ground; weekdays, 0 = Saturday | haat, van, the shop |
| `pond` | `at, w, d, rot, ghat`: a pond and the dry spot on its bank | pond, ber |
| `grove` | `at, palms`: coconut palms | dab |
| `field` | `at, beds, fireflies, dates`: a farmer's beds, the firefly corners round them (`at, r, kind`), date palms | jonaki, gachhi |
| `flock` | `pen, beel, m, p`: a duck walk from the beel to the pen | hash |
| `bandh` | `breach, along, river, ends, pit, high, gher` | bandh |
| `ghat` | A boat landing on a river | boats |
| `jonaki` | `at, pattern`: where the place's firefly card is found, and its flash | cards |
| `exits` (Khulna) | Sonadanga bus terminal, Khulna railway station, Rupsha ghat | doors |
| `home` (Sahas) | The whole homestead, in game metres | everything at home |

## Rules

- **Who goes where.** On foot: land, and water within 10 m of a bank (wading to 1 m deep, then swimming at 1 m/s). The van: roads and lanes only, and dyke tops 2 m wide or more. The dingi: any water more than 1.5 m from a bank. Ground ids over 127 stop you softly at the edge, with a sign: "Satkhira district", "Bagerhat district", "Sundarbans reserve: no entry".
- **Seasons** move the water edge. Beels fill in the monsoon and drain by winter; field edges flood; dyke tops stay dry. A breached bandh is the exception, drawn by the job.
- **Edges.** The real boundary of Khulna district. The doors in `reference/integration/doors.json` are the only ways out.
- **Rivers** carry launches and trawlers between the ghats, on the lines in `rivers.json`.

## Filling the land

Nothing on land is stored except the homestead and what places.json lists. Place trees, houses, haystacks, bananas, bamboo and cattle by a hash of cell position and ground type, as `scene.js` does, so every player sees the same village. Keep its rules: nothing on a road, a lane, a bed or a dyke top; nothing that would hide ground the player can enter from the camera; homestead clumps of trees round every house, as in the real southwest.

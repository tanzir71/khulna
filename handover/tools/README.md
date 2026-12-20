# Tools

These made what is in `public/khulna` and `reference/ui/img`. Codex does not need to run them. They are here so the owner can change the map, add a model or redraw a screen later.

## Map, in this order

```
cd <raw>
python3 map/getrast.py wc && python3 map/getrast.py gsw         # the two rasters, cut to the Khulna box
for t in div area seg water landuse places infra; do python3 map/ov.py $t; done   # Overture Maps 2026-12-16.0
python3 map/bake.py <raw>                                       # land, water in the dry season and the monsoon, ground, height, on a 4 m grid
python3 map/places.py <raw> public/khulna/world                 # roads, routes, places, the homestead, chunks, manifest
```

`<raw>` holds the source data, which is not in the repo (about 1 GB with the Overture downloads):

| File | From |
|---|---|
| `wc.tif` | ESA WorldCover 2021 v200, tile N21E087 |
| `gsw.tif` | JRC Global Surface Water 1.4, occurrence, tile 80E 30N |
| `division.parquet`, `division_area.parquet`, `segment.parquet`, `water.parquet`, `land_use.parquet`, `places.parquet`, `infra.parquet` | Overture Maps 2026-12-16.0, box 89.18, 22.28 to 89.78, 23.06 |

`map/places_in.json` lists the 17 places with their real longitude and latitude. `map/lens.py` is the lens; `reference/lookdev/geo.js` is the same lens in JavaScript, and `test.mjs` checks they agree. The bake takes about 4 minutes, `places.py` a few seconds.

## Models

```
cd models && python3 build_assets.py --out ../../../public/khulna/models --from boats props khulna
```

Needs Blender's `bpy` 5.3. `khulna.py` holds this game's models (people in Khulna's clothes, ducks, hens, crops, palms, houses, haat, bandh, nets, items, vans); `boats.py`, `props.py` and `kit.py` are the shared Bangladesh kit.

## Interface

```
node ui/shoot-scene.mjs <project> <shots> shots            # engine frames from reference/lookdev, with the playable share of each
node ui/shoot-scene.mjs <project> <renders> thumbs          # each model on a clear ground
node ui/positions.mjs <project> <shots>                     # where each frame stands, for the small charts
python3 ui/uiassets.py <project> <shots> <renders> <raw>    # backgrounds, firefly cards, sprites, the 8-bit chart, the small charts, the title's dither
node ui/uidata.mjs                                          # from the project folder: offers, routes and bot results for the screens
node ui/shoot-ui.mjs reference/ui handover/screens          # the screen pictures
node ui/check-centring.mjs reference/ui                     # every one-line panel centred on its face
python3 ui/figma-pages.py reference/ui <shots> <renders> <out>   # the Asset kit and Renders pages for Figma
```

`ui/sprites.py` turns renders into pixel sprites; `--box` is in sprite pixels, shown at 2 px.

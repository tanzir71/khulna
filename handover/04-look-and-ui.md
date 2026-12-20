# Look and UI

Two layers that stay separate: a calm low-poly world, and a crisp pixel-art interface on top.

Figma: https://www.figma.com/design/ng4wAU9bCWkyoSZ8UxC5HE/Khulna

| Page | What | Link |
|---|---|---|
| Screens | 25 desktop screens, 1440 x 810 | [Screens](https://www.figma.com/design/ng4wAU9bCWkyoSZ8UxC5HE/Khulna?node-id=0-1) |
| Phone | 6 layouts, 844 x 390 | [Phone](https://www.figma.com/design/ng4wAU9bCWkyoSZ8UxC5HE/Khulna?node-id=7-26) |
| Pixel kit | Colours, type, panels, controls, HUD parts and 72 icons, as 96 components; sprites | [Pixel kit](https://www.figma.com/design/ng4wAU9bCWkyoSZ8UxC5HE/Khulna?node-id=7-27) |
| Asset kit | People, animals, crops, things you hold, offer pictures, the 17 firefly cards, the chart | [Asset kit](https://www.figma.com/design/ng4wAU9bCWkyoSZ8UxC5HE/Khulna?node-id=7-28) |
| Renders | 16 engine frames and all 128 models | [Renders](https://www.figma.com/design/ng4wAU9bCWkyoSZ8UxC5HE/Khulna?node-id=7-29) |

The same screens are live HTML in `reference/ui`. **Where Figma and the HTML differ, follow the HTML.** PNGs are in `handover/screens`. Colours are variables in the `Game colour` collection, type is six text styles.

## The pixel UI

Port `pixel.css`, `pixel.js`, `parts.js` and `icons.js`. Take markup from `screens.js`. `game.js` holds the name, the credit line and the firefly colour.

- **Grid.** One UI pixel is 2 CSS px. On screens under 900 px wide, keep 2 px and use the phone layouts. Over 2,200 px wide, scale the whole UI by 1.5 or 2, nothing between.
- **Size.** Panels hug their content. Make room by cutting words, not by growing the panel. In play the HUD is four small corner pieces and one strip, plus one side panel when you open it.
- **Type.** Jersey 10 at 18.667 for detail, 37.333 for scores and card titles, 56 for page titles, 74.667 for the final score. Jersey 15 at 27 px for names, labels and buttons. These sizes land on whole pixels. Use no others.
- **Bangla.** `bangla()` draws Anek Bangla Bold at 14, 18 or 20 px, keeps only solid pixels and scales them up. Cache the result per string. Always set `aria-label`.
- **Panels.** `panelCss()` gives nine 9-slice borders: ink, paper, line, pick, slot, mustard, red, teal, mint. Generate once at start. The frame is drawn 12 px deep and takes 8 px of layout.
- **Vertical centring.** Centre text on the face you can see. Flat panels (ink, line, pick, slot) get equal padding above and below. Bevelled ones (paper, mustard, red, teal, mint) get 4 px more below, because the lip eats 4 px. `pd()` in `parts.js` does this. Put text in a flex row, never as bare inline text. `check-centring.mjs` passed all 74 one-line panels.
- **Buttons, chips and one-line tags** are 38 to 42 px high. A score pop is a small ink tag for about a second, not a banner.
- **Icons** are 24 px, drawn on a 12 by 12 grid. Pickers may use 48 px. 72 in `icons.js`, firefly, jar, egg, duck, snail, sack, salt and tide among them.
- **Sprites** are made from the 3D models and always shown at their own size, so one sprite pixel is 2 px. Never scale them.
- **Motion.** Steps, not easing: 2 to 4 frames for a press, a blink or a panel opening. Numbers count up in steps.
- **On a phone** only six layouts are drawn. Build the rest from the same panels: one panel at a time, at its desktop size, the action button bottom right, lists that scroll inside the panel.
- **Clear type.** A setting that swaps the pixel fonts for a plain one at 16 px and up.

| Colour | Hex | Use |
|---|---|---|
| ink | #0E2A2E | Panels, outlines |
| raise | #1B464A | Insets |
| paper | #F1EDDD | Cards, main text |
| shade | #CFC7A6 | Lower edge of paper |
| muted | #A3BDB5 | Second text on ink |
| muted on paper | #4F6966 | Second text on paper |
| mustard | #F0B32E | The one main action, rewards |
| red | #E2502F | Danger only |
| teal | #1E7A78 | Water on the chart, calm accents |
| mint | #86C5AE | Safe, filled, the van |
| sky | #58B0D0 | Water in hand, the tide |
| firefly | #E6F07A | Fireflies and the jar, nothing else |

### Parts of the playing screen

| Part | Where | Holds |
|---|---|---|
| Place sign | Top left | The place in Bangla and Latin, one line of state: where, season, time |
| Job strip | Top middle | Job number, what to do now, one line with the clock, one amount with a bar |
| Score | Top right | Score and streak |
| Fireflies | Under the score, at home and at night | Tonight's count on your land, with the change since last night. Firefly yellow |
| Side panel | Right, under the score | Today, a bed, the crew, the crown of a palm, the sap pots: one at a time |
| State | Bottom left | Energy, water in hand, the van. One big number, one bar for what you carry, one line that says what to do next |
| Chart window | Bottom right | 248 m across. Mustard is where to go, red a danger, firefly yellow the corners |
| Keys | Bottom middle | Up to three, only the ones that work now. Fades after 20 s without change |
| Edge tag | Screen edge, at the height of the thing | A jackal in the reeds, the ducks on the low field, the fry in the gher, with metres |

**Watermark.** `tanziro.com` in the bottom right of every screen, 24 px from the side and 12 px from the bottom, 80% opacity with a faint dark edge so it reads on any ground. It links to https://tanziro.com. The chart window sits above it.

## The 3D world

Port from `reference/lookdev`: `look.js` holds the ground colours by id (`BIOME`), the water by kind (`WATER`), the firefly colours, six moods and the fog. `scene.js` draws terrain, water, roads, the homestead, beds and crops, props and fireflies. `shots.js` has 16 game moments and a night view of every place.

- **Camera:** orthographic, offset (1, 1, 1), looking toward -x, -z. Screen right is +x -z. The player sits away from the nearer edge so the frame fills with ground they can enter.

| Doing | View height |
|---|---|
| Climbing, the sap pots | 24 m |
| At a board, casting, herding | 26 m |
| A bed, the haat, the bandh | 30 m |
| A night on foot | 32 m |
| Morning at home | 36 m |
| On the van | 38 m, up to 50 m at speed |
| The seine, the title | 44 m |
| A town | 60 m |
| On a river in the dingi | 64 m |

- **Moods:** day, dawn, morning fog, dusk, night, storm, in `MOOD`. Dawn and dusk are calm, not orange. Blend between them over 20 s.
- **Water** has a colour and a clearness for each kind, in `WATER`: river, gher, pond, beel, creek, city. Ponds are the darkest and clearest; ghers are paler and cloudy.
- **Crops** are one model per crop, drawn in rows on the bed by state (`CROP` in `scene.js`): seedling smaller, ready full size, overgrown 15% taller, dead swapped for `dead_plant`. Lau, korola and shim hang on the macha.
- **Fireflies, sparse.** A handful to a corner, spread about twice the corner's radius, under half lit at any moment. A lit firefly is a 9 px core over a 26 px soft halo at 38%; a dark one a faint 6 px ember. Bamboo corners hold them up to 3.4 m high, trees to 5 m. Nalian's trees flash all together. At most 12 lit in any view at home on a monsoon night: a dark field with a few lights reads as fireflies, a cloud of them reads as a particle effect.
- **The lamp** at night is a circle of light 7 m across at most. Outside it, the land is dark but readable.
- One sun, one shadow map that follows the camera and snaps to its texels. Fog is a ring on the ground around the player, not depth fog.

### Models

128 models, 48,106 triangles, 3.75 MB, in `public/khulna/models`. `manifest.json` lists each one's group, size, parts and sockets.

- **Groups:** people 14, animals 10, farm 21 (beds, crops, macha, nets), trees 5, buildings 15 (houses, coop, duck house, haat, sluice gate, bus counter), bandh 4, items 14, vehicles 4 (van, nosimon, bus, easybike), boats 5, shore 25, hazards 6, pickups 4, wildlife 1.
- **Sockets** say where things go: `seat`, `cargo_0` to `cargo_5` and `lamp` on the van and boats, `hand_l` and `hand_r` on people, `pot` and `climb_top` on a tapped date palm, `door` on the coop and duck house, `door` and `bulb` on houses, `end_l` and `end_r` on the seine net.
- **People** are jointed at the hips, shoulders, waist and neck, from the same kit as the other game-stack games. Walk, creep, pick, climb, cast and lift are turns of those parts in code; `shots.js` has the poses. `farmer_woman_night` and `farmer_man_night` hold the jar. Seated people swap `lower_stand` for `lower_sit`.
- One double-sided vertex-colour material with shading baked in. Keep it to one material.
- New models: add to `handover/tools/models/khulna.py` in the same style and run `build_assets.py`.

The look reference is not optimised. Treat it as the picture to match, not the way to draw it.

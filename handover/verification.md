# Jonaki playtest notes

These are the milestone 9 results. The browser runs used Windows and Playwright. The simulation checks use the production district code and the public map.

## Playing and resuming

Chrome ran a market job for more than a minute at 1440 × 810 and at 844 × 390 with mobile emulation. Each run walked to the board, accepted an order, loaded up, rode the van, rang the bell, paused, reloaded and resumed. Both kept the active job and pose. Shorter checks passed in Edge, Firefox and WebKit.

For the night check, the test waited until dusk at home, placed a save beside a firefly and caught it through the normal controls. It exported a text save, imported it in a second profile, saved a PNG and closed the first tab. With the network disabled the game restored the same position and jar. The service worker cached 290 files locally. The storage-blocked session showed the warning and could open the house menu.

The mark remained clickable on the title, new run, farm, pause and share screens checked at phone size. It also appears in the exported PNG.

## Simulation and balance

- The port of the reference suite checked 6,528 offers at 17 places and simulated 14,350 jobs including 7,809 big jobs. Three sequences each reached 1,500 jobs.
- The mock host received Tk 195 from the first market order. All nine job types completed through the stage controller. This test jumps between sites, exercises the controls at each stage and uses accelerated steps. It covers saving on a palm, parking and resuming the van, sorting after a sweep and the crew response to hyacinth.
- Eight doors preserved the active job. Three days away advanced the farm and left eggs in the store, all eight ducks and six hens alive and no dead beds. The suite also covers the coordinate transform, torn saves, wallet, night, skills, breach and seine.
- Twelve monsoon simulations started at the field corner. The slowest 16-firefly jar took 100.3 seconds to fill. At most 11 were lit in a sampled view.
- The supplied home pond measures 30 × 22 game metres, the gher 44 × 32 and the Dumuria–Chuknagar link 1,566. The east–west monsoon waterline at the exact Rupsha landing spans 74 game metres. The design estimate is about 110. The baked river and map scale are unchanged.

| Season | Tended farm, Tk | Sprayed farm, Tk |
| --- | ---: | ---: |
| Winter | 2,866 | 1,166 |
| Spring | 2,286 | 734 |
| Monsoon | 1,404 | 419 |
| Autumn | 2,286 | 950 |

These are bot earnings. A person still needs to compare full seasons by hand.

## Ground and rendering

Each walk starts at a board. For five simulated minutes by day and again by night, the walker steps at 60 Hz. Each second the test projects a 20 × 20 grid onto the map with the camera lean. It excludes outside cells and water deeper into a body of water than the 10 m bank limit. This estimates terrain coverage. Small props, building footprints and temporary obstructions aren't subtracted.

| Place | Day | Night |
| --- | ---: | ---: |
| Sahas | 99.2% | 99.7% |
| Magurkhali | 98.2% | 98.4% |
| Dumuria | 100% | 100% |
| Kharnia | 99.5% | 98.9% |
| Chuknagar | 100% | 100% |
| Dakatia | 99.3% | 99.7% |
| Khulna | 100% | 100% |
| Surkhali | 92.3% | 95.2% |
| Paikgachha | 100% | 100% |
| Nalian | 81% | 86.6% |

Chrome reported 2,087,811 encoded resource bytes at the first playable view in the local preview. The offline download runs separately. The highest draw counts across the ten board views were 104 calls and 137,038 triangles at 844 × 390, and 114 calls and 134,139 triangles at 1440 × 810. The stationary 844 × 390 view averaged about 60 animation frames per second over five seconds on this computer.

Physical mid-range Android performance, Android Chrome, iPhone Safari and desktop Safari remain unverified. WebKit and viewport emulation cover some of those paths. Test long play on those devices, particularly sustained frame pacing, touch movement, warnings during time skips and the full district edge. The checks sample specific scenes and events. They cannot establish every possible combination of hazards, weather and viewing angles.

## Repeating the checks

With Node.js 22.12 or later, run `npm ci`, `npm run build` and `npm test`. The browser scripts use installed Chrome and Edge. Install Playwright's other engines with `npx playwright install firefox webkit` if needed.

- Serve the production build locally with `npm run preview -- --port 4317`. In another terminal run `npm run test:play` and `npm run test:offline`. To use the other browsers run `node tests/play.mjs edge firefox webkit`.
- Serve the development build with `npm run dev -- --port 4318` and run `npm run test:views` in another terminal. It renders the boards and saves selected scenes in `.local/results/`.
- The static deployment contains only the playable site, licences and assets. The test harness stays outside `docs/`.

# Jonaki (জোনাকি) · A farming game set in Khulna, Bangladesh

[Play Jonaki in your browser](https://tanzir71.github.io/khulna/)

Your home is in Sahas, a village in Dumuria. Walk past the kitchen to the pond, fill a clay pitcher called a kolshi and carry it to the vegetable beds on the raised banks of the gher. Look for the okra that’s ready to pick.

Move with WASD or the arrow keys. Hold Shift to run. Press E to act, F for a second action, Tab for today’s chores and M for the chart. On a phone, turn the screen sideways and use the stick and buttons.

At the pond steps, press F to feed the fish or cast a net. Hold E to swing and release near the top of the swing. At a coconut palm, choose a ripe bunch and alternate hands when the trunk leans. E lowers the fruit on a rope. F drops it.

Press J to find the job board at the village gate. Pick a market order, load the van with E and press E again to set off. Steer with A and D. W pedals, S brakes and reverses, and Space rings the bell. The van follows the road. Press F to step off and E beside the parked van to get back on. The chart lists rides and haat days.

At the house, choose **Wait until dusk**. Creep toward the lights with the lamp off. Hold E to sweep the jar and press R near a bed to let the fireflies go. At the duck house, pen the flock before midnight. Sleep at home after 21:00 for the morning report.

Each season lasts six game days. Beyond the farm you can climb palms, fish, walk ducks home, help repair an embankment or row from a river landing. The game saves in this browser. Pause to export a save or a PNG of your run. You can play offline once the background download finishes.

## About me

I’m [Tanzir Rahman](https://tanziro.com/). I make browser games about places and everyday work in Bangladesh. Jonaki takes its name from the Bangla word for firefly. The small stretch of ground between a pond and a vegetable bed is at the heart of this game. You cross it with water in the morning and a jar of fireflies after dark.

## Development

Run `npm ci`, then `npm run dev` with Node.js 22.12 or later. Use `npm run build` to type-check the code and build the static site in `docs/`. GitHub Pages serves this directory from main. The standalone host runs the Khulna district through the [Open Bengal interface](src/district.d.ts).

## Verification

Run `npm test` for the mission suite, the mock host and the day and night simulations. The [playtest notes](handover/verification.md) explain how to run the browser checks and which devices still need a hands-on pass.

## Credits

The [world data](public/khulna/world/) includes © OpenStreetMap contributors and Overture Maps Foundation under ODbL 1.0, ESA WorldCover and EC JRC/Google. See [credits and licences](handover/credits.md). Market days, crop protection and flash patterns are game rules.

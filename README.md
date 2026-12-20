# Jonaki (জোনাকি) · A farming game set in Khulna, Bangladesh

[Play Jonaki in your browser](https://tanzir71.github.io/khulna/)

Your home is in Sahas, a village in Dumuria. Walk past the kitchen to the pond, fill a clay pitcher called a kolshi and carry it to the vegetable beds on the raised banks of the gher. Look for the okra that’s ready to pick.

Move with WASD or the arrow keys. Hold Shift to run. Press E to act, F for a second action, Tab for today’s chores and M for the chart. On a phone, turn the screen sideways and use the stick and buttons.

## About me

I’m [Tanzir Rahman](https://tanziro.com/). I make browser games about places and everyday work in Bangladesh. Jonaki takes its name from the Bangla word for firefly. The small stretch of ground between a pond and a vegetable bed is at the heart of this game. You cross it with water in the morning and a jar of fireflies after dark.

## Development

Run `npm ci`, then `npm run dev` with Node.js 22.12 or later. Use `npm run build` to type-check the code and build the static site in `docs/`. GitHub Pages serves this directory from main. The standalone host runs the Khulna district through the [Open Bengal interface](src/district.d.ts).

## Credits

The [world data](public/khulna/world/) includes © OpenStreetMap contributors and Overture Maps Foundation under ODbL 1.0, ESA WorldCover and EC JRC/Google. See [credits and licences](handover/credits.md). Market days, crop protection and flash patterns are game rules.

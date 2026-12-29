# Harsha Sakamuri

My portfolio. The whole page is one scene that scrolling moves through: a button is pulled off the page, becomes an application, and travels through the things I built.

```bash
npm install
npm run dev
```

* Words, links and recordings: `src/data/facts.ts`
* When each chapter happens: `src/stage/timeline.ts`
* The chapters: `src/stage/chapters`
* The fluid: `src/stage/fluid.glsl.ts`. The world of blocks behind the page: `src/stage/field.glsl.ts` and `field.ts`. Slow computers get saved pictures of both from `public/film`.
* Phones get their own page over the same world: `src/stage/phone.tsx`

It draws only what the computer can keep up with, and shows one plain sheet when printed or when the system asks for less motion.

## Credits

* The wallpaper Ashura draws is by [MoeHikaru](https://twitter.com/MoeHikaru1/status/2011294860251451687).
* "She Dreams in Blue" by [Josh Woodward](https://www.joshwoodward.com/song/SheDreamsinBlue), CC BY 4.0.
* "Night Owl", "Day Bird" and "Something Elated" by [Broke For Free](https://freemusicarchive.org/music/Broke_For_Free/), CC BY 3.0. All songs were only made evenly loud.
* Red Fuji and The Great Wave by Hokusai and Wheat Field with Cypresses by Van Gogh are in the public domain.

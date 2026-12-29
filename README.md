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

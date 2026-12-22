# Cosmic Calendar

A planning calendar drawn as an enneagram. Three octaves run on one clock, and you can look at them three ways:

- **Wheel**: one lap of the enneagram, with each octave as a ring that enters at 9, 3 or 6.
- **Spiral**: time winding outward, one lap per turn, with each octave as a strand.
- **Linear**: a plain timeline, with an **Octaves** lens and a **Three Horizons** lens (the corners 9, 3 and 6 read as H1, H2 and H3).
- **Plan**: every point as it comes round, with its note and quality, and two boxes: what you expect (stamped with the date you wrote it) and what happened.

A lap can be a year, a week, a day or any number of days, and everything scales with it. Move back and forward a point or a lap at a time, or pick a date.

## Framework

- Point labels: the transformational-journey labels from the QSSG study group, after Anthony Hodgson.
- Octave steps (doh, re, mi, shock, fah, sol, shock, la, si, doh!) and their qualities: Hodgson, *The Transformational System as Enneagram* (E-Systems course, 2020), session 2.
- Three octaves: Hodgson's triple process (session 3). Octave A runs, B enters at the first hazard (3), and C enters at the second (6).
- Interval spacing is held as data (`spacing` in `framework.js`). It is even by default.

## Your data stays yours

The repository ships with made-up sample data only. The app looks for your own data in this order:

1. A JSON file loaded from **Your data** at the foot of the page. It is kept in that browser's storage, never uploaded.
2. `data.local.js` next to `index.html`. This file is git-ignored. Copy `data.sample.js`, rename the global to `window.OCT_LOCAL`, and fill it in.
3. `data.sample.js`.

Notes typed into the plan are saved in the browser's local storage only.

Data shape (same for the JSON file, minus the `window.` wrapper):

```js
{
  base: 'YYYY-MM-DD',          // when the first octave enters, at point 9
  octaves: [                   // k0 = entry point: 0 (=9), 3 or 6
    { id, name, role, k0, color, horizon, hz, firstLap /* optional, default 0 */ }
  ],
  anchors: [                   // dated events; `end` makes a range; `est` marks a guess
    { d: 'YYYY-MM-DD', label, end, est }
  ]
}
```

## Run it

Open `index.html` in a browser. There's no build step and nothing to install.

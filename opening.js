// TeaTime — the opening, every time the app opens. The same file in both repos (TeaTime (May)/opening.js and
// TeaTime-TV/opening.js): keep them identical. Copied on 7 Dec from a screen recording of the real phone app (Nam's animation).
//
//   0.1 s  one petal fades in, soft at first
//   0.5 s  it fans out, clockwise, into a flower of 8 petals that keeps turning
//   1.35 s the flower folds back into the TeaTime logo; the dot pops in, then the last (orange) petal settles
//   2.3 s  the logo slides left as "TeaTime" draws itself in beside it, letter by letter (stems first, then the cross strokes)
//   3.1 s  "Your family is waiting" fades in under it, word by word
//   3.7 s  done; the app holds it a moment, then shows Home (the phone fades, the TV bursts into butterflies)
//
// TeaTimeOpening.mount(host, { scale }) draws it into host and starts it. scale 1 is the phone (logo 96 px); the TV uses 3.3.
// It returns { seek(seconds), cancel() }: seek freezes it at that moment (review storyboards, reduced motion).
(function () {
  const END = 3.7;
  const PIVOT = "52px 54px"; // where the petals meet, in the logo's own 108 × 108 units
  const BASE = -15; // the first petal leans a little left
  const OUT = "cubic-bezier(.2,.8,.2,1)", IN_OUT = "cubic-bezier(.45,0,.2,1)";
  const NAME = "TeaTime", LINE = "Your family is waiting";

  // The logo (assets/logo-emblem.svg): the orange petal at the bottom left, three more petals, and the dot.
  const P_LOW = "M42.35 90.97C25.97 92.95 11.69 86.25 10.46 76.02 9.22 65.78 21.5 55.88 37.88 53.9 54.26 51.92 68.54 58.62 69.77 68.86 71.01 79.1 58.73 89 42.35 90.97Z";
  const P_CORE = [
    "M50.09 46.45C34.92 39.97 19.33 42.41 15.28 51.89 11.24 61.37 20.25 74.31 35.43 80.79 50.6 87.27 66.18 84.83 70.23 75.35 74.28 65.87 65.26 52.93 50.09 46.45Z",
    "M28.57 56.87C35.58 75.38 50.64 86.84 62.21 82.46 73.79 78.07 77.48 59.51 70.47 41 63.46 22.48 48.4 11.03 36.82 15.41 25.25 19.79 21.56 38.35 28.57 56.87Z",
    "M43.85 40.64C36.07 58.85 39 77.55 50.38 82.41 61.76 87.27 77.28 76.45 85.06 58.24 92.83 40.03 89.91 21.33 78.53 16.47 67.15 11.61 51.62 22.44 43.85 40.64Z",
  ];
  const P_DOT = "M93.28 75.16C91.27 77.73 87.55 78.18 84.99 76.16 82.42 74.15 81.97 70.43 83.98 67.87 86 65.3 89.71 64.85 92.28 66.87 94.85 68.88 95.3 72.6 93.28 75.16Z";
  const GRADS = [ // [x1, y1, x2, y2, stops] from the logo file
    [126.94, 63.89, 15.79, 12.83, [[0, "#6100A5"], [.516, "#D20661", .6], [.852, "#F2B53B"]]],
    [82.91, 92.56, -.15, 105.48, [[.005, "#6100A5"], [.303, "#D20661", .6], [.885, "#F2B53B"]]],
    [31.49, -34.51, 108.26, 88.58, [[0, "#6100A5"], [.371, "#D20661", .6], [.858, "#F2B53B"]]],
    [90.47, -17.08, 79.58, 104.69, [[0, "#6100A5"], [.514, "#D20661", .6], [.922, "#F2B53B"]]],
    [105.07, 59.46, 79.36, 75.71, [[.259, "#6100A5"], [.718, "#D20661", .6], [1, "#F2B53B"]]],
  ];
  let uid = 0;

  const grad = (id, [x1, y1, x2, y2, stops]) =>
    `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" gradientUnits="userSpaceOnUse">` +
    stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("") + "</linearGradient>"; // solid, as the app draws it (the file's 60 % stops looked see-through on the dark screen)

  function markup(u) {
    const petals = Array.from({ length: 8 }, () =>
      `<g class="op-petal" style="transform-origin:${PIVOT}"><ellipse cx="52" cy="16" rx="34" ry="50" fill="url(#op${u}p)"/></g>`).join("");
    return `<div class="op-brand"><div class="op-move">
      <div class="op-logo">
        <svg class="op-flower" viewBox="0 0 108 108" aria-hidden="true"><defs>
          <linearGradient id="op${u}p" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#F7A93D"/><stop offset=".2" stop-color="#F06A42"/><stop offset=".46" stop-color="#E2305A"/><stop offset=".78" stop-color="#D4166A"/><stop offset="1" stop-color="#B80E72"/></linearGradient>
        </defs>${petals}</svg>
        <svg class="op-emblem" viewBox="0 0 108 108" aria-hidden="true"><defs>${GRADS.map((g, i) => grad(`op${u}g${i}`, g)).join("")}</defs>
          <path class="op-low" d="${P_LOW}" fill="url(#op${u}g0)" style="transform-origin:40px 72px"/>
          <g class="op-core" style="transform-origin:${PIVOT}">${P_CORE.map((d, i) => `<path d="${d}" fill="url(#op${u}g${i + 1})"/>`).join("")}</g>
          <path class="op-dot" d="${P_DOT}" fill="url(#op${u}g4)" style="transform-origin:88.6px 71.5px"/>
        </svg>
      </div>
      <div class="op-words" aria-label="TeaTime. ${LINE}" role="img">
        <div class="op-name">${[...NAME].map((c) => `<span>${c}</span>`).join("")}</div>
        <div class="op-line">${LINE.split(" ").map((w) => `<span>${w}</span>`).join(" ")}</div>
      </div>
    </div></div>`;
  }

  function mount(host, { scale = 1 } = {}) {
    const u = ++uid;
    host.innerHTML = markup(u);
    const brand = host.querySelector(".op-brand");
    brand.style.setProperty("--s", scale);
    const anims = [];
    // One animation per element over the whole opening, keyframes given in seconds: [[t, props, easing to the next], …]
    const track = (el, frames) => {
      const kf = frames.map(([t, props, easing]) => ({ ...props, offset: Math.min(1, t / END), ...(easing ? { easing } : {}) }));
      if (kf[0].offset > 0) kf.unshift({ ...frames[0][1], offset: 0 });
      if (kf[kf.length - 1].offset < 1) kf.push({ ...frames[frames.length - 1][1], offset: 1 });
      const a = el.animate(kf, { duration: END * 1000, fill: "both" });
      anims.push(a);
      return a;
    };
    const rot = (d) => ({ transform: `rotate(${d}deg)` });

    // 1. The flower: petal 0 fades in, the rest fan out from it, it turns, then folds towards the logo's shape and fades.
    const SPIN = 50;
    track(host.querySelector(".op-flower"), [
      [0.08, { transform: "rotate(0deg) scale(1)", filter: "blur(6px)" }, "ease-out"],
      [0.5, { transform: "rotate(0deg) scale(1)", filter: "blur(0px)" }],
      [1.35, { transform: "rotate(40deg) scale(1)", filter: "blur(0px)" }, IN_OUT],
      [1.72, { transform: `rotate(${SPIN}deg) scale(.55)`, filter: "blur(0px)" }],
    ]);
    host.querySelectorAll(".op-petal").forEach((p, i) => {
      const open = BASE + i * 45;
      let fold = -55 + i * 11 - SPIN; // fold to the side the logo's petals sit, whichever way round is shorter
      while (fold - open > 180) fold -= 360;
      while (open - fold > 180) fold += 360;
      track(p, i === 0
        ? [[0, { ...rot(BASE), opacity: 0 }], [0.08, { ...rot(BASE), opacity: 0 }, "ease-out"], [0.5, { ...rot(BASE), opacity: 1 }],
          [1.35, { ...rot(BASE), opacity: 1 }, IN_OUT], [1.5, { opacity: 1 }], [1.72, { ...rot(fold), opacity: 0 }]]
        : [[0.52, { ...rot(BASE), opacity: 0 }, OUT], [0.6 + i * 0.02, { opacity: 0.93 }], [0.9, { ...rot(open), opacity: 0.93 }],
          [1.35, { ...rot(open), opacity: 0.93 }, IN_OUT], [1.5, { opacity: 0.93 }], [1.72, { ...rot(fold), opacity: 0 }]]);
    });

    // 2. The logo forms where the flower folded: three petals, the dot pops, then the orange petal settles.
    track(host.querySelector(".op-core"), [
      [1.5, { opacity: 0, transform: "rotate(-30deg) scale(1.15)" }, OUT],
      [1.8, { opacity: 1, transform: "rotate(0deg) scale(1)" }],
    ]);
    track(host.querySelector(".op-dot"), [
      [1.72, { opacity: 0, transform: "scale(0)" }, OUT], [1.86, { opacity: 1, transform: "scale(1.35)" }, "ease-in-out"],
      [1.96, { opacity: 1, transform: "scale(1)" }],
    ]);
    track(host.querySelector(".op-low"), [
      [1.95, { opacity: 0, transform: "translate(10px,-6px) rotate(-12deg)" }, OUT],
      [2.3, { opacity: 1, transform: "translate(0px,0px) rotate(0deg)" }],
    ]);

    // 3. The logo slides left as the name draws in beside it. Until then the logo sits in the middle of the screen.
    const move = host.querySelector(".op-move"), words = host.querySelector(".op-words");
    const slide = () => (words.offsetWidth + parseFloat(getComputedStyle(move).columnGap || 0)) / 2;
    const slideFrames = (dx) => [[2.3, { transform: `translateX(${dx}px)` }, "cubic-bezier(.4,0,.2,1)"], [3.0, { transform: "translateX(0px)" }]];
    const moveAnim = track(move, slideFrames(slide()));
    // The width depends on the font: measure again once it has loaded.
    document.fonts?.ready.then(() => { if (move.isConnected) moveAnim.effect.setKeyframes(toKeyframes(slideFrames(slide()))); });
    const toKeyframes = (frames) => {
      const kf = frames.map(([t, props, easing]) => ({ ...props, offset: t / END, ...(easing ? { easing } : {}) }));
      return [{ ...frames[0][1], offset: 0 }, ...kf, { ...frames[frames.length - 1][1], offset: 1 }];
    };
    // Each letter flickers in as broken pieces (a sliver, then two bands, then all but its middle, then whole), a little out
    // of order, so the word assembles left to right in about half a second, as in the app (an "e" shows as a "c" for a moment).
    const rnd = (j, k) => { const x = Math.sin(j * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
    const bands = (l, r1, a, b, r2, c, d) => `polygon(${l}% ${a}%, ${r1}% ${a}%, ${r1}% ${b}%, ${l}% ${b}%, ${l}% ${c}%, ${r2}% ${c}%, ${r2}% ${d}%, ${l}% ${d}%)`;
    const STEP = "steps(1, end)", JIT = [0, .05, .01, .06, .02, .04, 0];
    host.querySelectorAll(".op-name span").forEach((s, j) => {
      const t = 2.4 + j * 0.06 + JIT[j % JIT.length], r = (k) => rnd(j, k);
      const a1 = 8 + r(1) * 40, l1 = 10 + r(2) * 30, b2 = 14 + r(3) * 14, c2 = 48 + r(4) * 22;
      track(s, [[t, { opacity: 0, clipPath: bands(0, 0, 0, 0, 0, 0, 0) }, STEP],
        [t + 0.015, { opacity: 1, clipPath: bands(l1, l1 + 30 + r(5) * 35, a1, a1 + 9, l1, a1 + 9, a1 + 9) }, STEP],
        [t + 0.06, { opacity: 1, clipPath: bands(0, 55 + r(6) * 45, 0, b2, 100, c2, c2 + 12 + r(7) * 14) }, STEP],
        [t + 0.11, { opacity: 1, clipPath: bands(0, 100, 0, 36 + r(8) * 8, 100, 56 + r(9) * 8, 100) }, STEP],
        [t + 0.17, { opacity: 1, clipPath: bands(0, 100, 0, 100, 100, 100, 100) }]]);
    });
    host.querySelectorAll(".op-line span").forEach((s, k) => {
      const t = 3.12 + k * 0.08;
      track(s, [[t, { opacity: 0, filter: "blur(4px)", transform: "translateY(3px)" }, "ease-out"],
        [t + 0.32, { opacity: 1, filter: "blur(0px)", transform: "translateY(0px)" }]]);
    });

    return {
      seek(sec) { anims.forEach((a) => { a.pause(); a.currentTime = Math.max(0, Math.min(END, sec)) * 1000; }); },
      cancel() { anims.forEach((a) => a.cancel()); host.innerHTML = ""; },
      brand,
    };
  }

  window.TeaTimeOpening = { END, mount };
})();

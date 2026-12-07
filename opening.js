// TeaTime — the opening, every time the app opens. The same file in both repos (TeaTime (May)/opening.js and
// TeaTime-TV/opening.js): keep them identical. Copied from a screen recording of the real phone app (Nam's animation),
// measured frame by frame from the 60 fps original (7 Dec): timings, sizes, positions and colours.
//
//   0.0 s  one petal fades in, soft and leaning left, and straightens up
//   0.35 s it fans out clockwise into a flower of 8 petals, which keeps turning slowly
//   1.22 s the flower folds back into the TeaTime logo: the petals on the right close onto the top-right petal,
//          then the ones on the left, as it shrinks (the flower is the logo's own petals plus five more)
//   1.55 s the logo is there; the dot grows in, then the orange petal swings out from behind
//   2.35 s "TeaTime" draws itself in beside the logo, stroke by stroke, as the logo and the name slide left together
//   3.18 s "Your family is waiting" fades up under it, word by word
//   3.95 s done; the app holds it a moment, then shows Home (the phone fades, the TV bursts into butterflies)
//
// TeaTimeOpening.mount(host, { scale }) draws it into host and starts it. scale 1 is the phone (logo 96 px); the TV uses 3.3.
// It returns { seek(seconds), cancel(), brand }: seek freezes it at that moment (review storyboards, reduced motion).
(function () {
  const END = 3.95;
  const NAME = "TeaTime", LINE = "Your family is waiting";
  // Everything below is in the logo's own 108 × 108 units.
  const P = [55.2, 59.2]; // where the flower's petals meet
  const PETAL = { rx: 32, ry: 56, up: 31.4 }; // one flower petal: an ellipse whose centre sits `up` above P

  // The logo (assets/logo-emblem.svg): the orange petal at the bottom left, three more petals, and the dot.
  const P_LOW = "M42.35 90.97C25.97 92.95 11.69 86.25 10.46 76.02 9.22 65.78 21.5 55.88 37.88 53.9 54.26 51.92 68.54 58.62 69.77 68.86 71.01 79.1 58.73 89 42.35 90.97Z";
  const P_CORE = [
    "M50.09 46.45C34.92 39.97 19.33 42.41 15.28 51.89 11.24 61.37 20.25 74.31 35.43 80.79 50.6 87.27 66.18 84.83 70.23 75.35 74.28 65.87 65.26 52.93 50.09 46.45Z",
    "M28.57 56.87C35.58 75.38 50.64 86.84 62.21 82.46 73.79 78.07 77.48 59.51 70.47 41 63.46 22.48 48.4 11.03 36.82 15.41 25.25 19.79 21.56 38.35 28.57 56.87Z",
    "M43.85 40.64C36.07 58.85 39 77.55 50.38 82.41 61.76 87.27 77.28 76.45 85.06 58.24 92.83 40.03 89.91 21.33 78.53 16.47 67.15 11.61 51.62 22.44 43.85 40.64Z",
  ];
  // The same three petals as ellipses: centre, half-width, half-length, and the way they point (degrees clockwise from up).
  const CORE = {
    left: { c: [42.76, 63.62], rx: 18.7, ry: 29.9, a: -67 },
    mid: { c: [49.52, 48.94], rx: 22.4, ry: 35.85, a: -20.7 },
    right: { c: [64.46, 49.44], rx: 22.4, ry: 35.85, a: 23.1 },
  };
  const P_DOT = "M93.28 75.16C91.27 77.73 87.55 78.18 84.99 76.16 82.42 74.15 81.97 70.43 83.98 67.87 86 65.3 89.71 64.85 92.28 66.87 94.85 68.88 95.3 72.6 93.28 75.16Z";
  const GRADS = [ // [x1, y1, x2, y2, stops] from the logo file, but solid: the file's pink is 60% see-through, the app's isn't
    [126.94, 63.89, 15.79, 12.83, [[0, "#6100A5"], [.516, "#D20661"], [.852, "#F2B53B"]]],
    [82.91, 92.56, -.15, 105.48, [[.005, "#6100A5"], [.303, "#D20661"], [.885, "#F2B53B"]]],
    [31.49, -34.51, 108.26, 88.58, [[0, "#6100A5"], [.371, "#D20661"], [.858, "#F2B53B"]]],
    [90.47, -17.08, 79.58, 104.69, [[0, "#6100A5"], [.514, "#D20661"], [.922, "#F2B53B"]]],
    [105.07, 59.46, 79.36, 75.71, [[.259, "#6100A5"], [.718, "#D20661"], [1, "#F2B53B"]]],
  ];

  // "TeaTime" in Poppins SemiBold, as strokes to draw it with (em units: x from each letter's pen position, y up from the
  // baseline). Measured from the font. Each stroke: [path points or ellipse arc, start, length] (seconds after the name starts).
  const PENS = [0, 0.577, 1.194, 1.872, 2.449, 2.727, 3.775], NAME_W = 4.392;
  const arc = (cx, cy, rx, ry, a0, a1) => { // an elliptical arc as points, angles in degrees anticlockwise from 3 o'clock
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 8)), pts = [];
    for (let k = 0; k <= n; k++) { const a = (a0 + (a1 - a0) * k / n) * Math.PI / 180; pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
    return pts;
  };
  const STROKES = [
    // T: the stem from the top, the bar from the left
    [0, [[0.29, 0.74], [0.29, -0.04]], 0.00, 0.26], [0, [[-0.01, 0.642], [0.58, 0.642]], 0.05, 0.27],
    // e: the round part first (from the right, over the top and round), the bar last
    [1, arc(0.31, 0.28, 0.21, 0.215, 8, 318), 0.04, 0.36], [1, [[0.0, 0.282], [0.6, 0.282]], 0.36, 0.17],
    // a: the stem, and the bowl from the upper left, down and round, the top last
    [2, [[0.54, 0.6], [0.54, -0.04]], 0.08, 0.26], [2, arc(0.28, 0.28, 0.18, 0.213, 160, 520), 0.1, 0.52],
    // T
    [3, [[0.29, 0.74], [0.29, -0.04]], 0.13, 0.26], [3, [[-0.01, 0.642], [0.58, 0.642]], 0.2, 0.26],
    // i: the dot, then the stem
    [4, [[0.14, 0.81], [0.14, 0.6]], 0.11, 0.1], [4, [[0.14, 0.58], [0.14, -0.04]], 0.14, 0.24],
    // m: the stem, then each arch
    [5, [[0.14, 0.6], [0.14, -0.04]], 0.14, 0.24],
    [5, [...arc(0.3325, 0.36, 0.1925, 0.13, 180, 0), [0.525, -0.04]], 0.22, 0.38],
    [5, [...arc(0.72, 0.36, 0.195, 0.13, 180, 0), [0.915, -0.04]], 0.34, 0.38],
    // e: this one starts from its tail at the bottom right and goes back round
    [6, arc(0.31, 0.28, 0.21, 0.215, 318, 8), 0.3, 0.4], [6, [[0.0, 0.282], [0.6, 0.282]], 0.62, 0.15],
  ];
  const NAME_AT = 2.4, NAME_STRETCH = 1.05; // when the name starts, and how much slower than the timings above

  let uid = 0;
  const grad = (id, [x1, y1, x2, y2, stops]) =>
    `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" gradientUnits="userSpaceOnUse">` +
    stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a ? ` stop-opacity="${a}"` : ""}/>`).join("") + "</linearGradient>";

  function markup(u) {
    const petals = Array.from({ length: 8 }, () =>
      `<g class="op-petal" style="transform-origin:${P[0]}px ${P[1]}px"><ellipse cx="${P[0]}" cy="${P[1] - PETAL.up}" rx="${PETAL.rx}" ry="${PETAL.ry}" fill="url(#op${u}p)"/></g>`).join("");
    const low = (cls) => `<path class="${cls}" d="${P_LOW}" fill="url(#op${u}g0)" style="transform-origin:69.8px 68.9px"/>`;
    // The name: real text, shown through strokes that draw themselves (a mask), 100 units to the em.
    const strokes = STROKES.map(([g, pts]) => `<path d="M${pts.map(([x, y]) => `${((PENS[g] + x) * 100).toFixed(1)} ${(-y * 100).toFixed(1)}`).join("L")}"/>`).join("");
    const nameSvg = `<svg class="op-name-svg" viewBox="0 -92.5 ${NAME_W * 100} 115" aria-hidden="true">
        <defs><mask id="op${u}m" maskUnits="userSpaceOnUse" x="-20" y="-120" width="${NAME_W * 100 + 40}" height="160">
          <g class="op-ink" fill="none" stroke="#fff" stroke-width="21">${strokes}</g></mask></defs>
        <text class="op-name-text" mask="url(#op${u}m)" x="0" y="0">${NAME}</text>
        <text class="op-name-text op-name-full" x="0" y="0">${NAME}</text>
      </svg>`;
    return `<div class="op-brand"><div class="op-move">
      <div class="op-logo">
        <svg class="op-flower" viewBox="0 0 108 108" aria-hidden="true"><defs>
          <linearGradient id="op${u}p" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#F59A45"/><stop offset=".3" stop-color="#EE6244"/><stop offset=".55" stop-color="#E0354A"/><stop offset=".8" stop-color="#D21A52"/><stop offset="1" stop-color="#C80A57"/></linearGradient>
        </defs>${petals}</svg>
        <svg class="op-emblem" viewBox="0 0 108 108" aria-hidden="true"><defs>${GRADS.map((g, i) => grad(`op${u}g${i}`, g)).join("")}</defs>
          ${low("op-low-echo")}${low("op-low-echo")}${low("op-low")}
          <g class="op-core" style="transform-origin:${Q[0]}px ${Q[1]}px">${P_CORE.map((d, i) => `<path d="${d}" fill="url(#op${u}g${i + 1})"/>`).join("")}</g>
          <path class="op-dot" d="${P_DOT}" fill="url(#op${u}g4)" style="transform-origin:88.6px 71.5px"/>
        </svg>
      </div>
      <div class="op-words" aria-label="TeaTime. ${LINE}" role="img">
        <div class="op-name">${nameSvg}</div>
        <div class="op-line">${LINE.split(" ").map((w) => `<span>${w}</span>`).join(" ")}</div>
      </div>
    </div></div>`;
  }

  // Easings as functions, for the parts worked out frame by frame.
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const span = (t, a, b) => clamp((t - a) / (b - a));
  const inOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const out = (x) => 1 - Math.pow(1 - x, 3);
  const lerp = (a, b, x) => a + (b - a) * x;
  const curve = (pts, t) => { // straight lines between measured points
    if (t <= pts[0][0]) return pts[0][1];
    for (let k = 1; k < pts.length; k++) if (t <= pts[k][0]) return lerp(pts[k - 1][1], pts[k][1], (t - pts[k - 1][0]) / (pts[k][0] - pts[k - 1][0]));
    return pts[pts.length - 1][1];
  };
  // How bright the petals are: dim at first, full by about 1.1 s (measured from the recording).
  const GLOW = [[0, 0], [0.25, 0.36], [0.38, 0.57], [0.48, 0.68], [0.65, 0.82], [0.82, 0.92], [0.95, 0.97], [1.12, 1]];

  // One flower petal at time t: its angle, size, offset and opacity.
  function petalAt(i, t) {
    const u = span(t, 0.33, 0.85), fan = u * (1.2 - 0.2 * u); // the fan opens, steadily, easing only at the end
    const spin = 24 * inOut(span(t, 0.62, 1.3)); // and the flower keeps turning (petals 0, 6 and 7 end up where the logo's are)
    const open = i * 45 * fan + spin;
    // Fold: right-hand petals close onto the top-right one, then the lower-left ones swing up onto the left one.
    const target = i <= 3 ? CORE.right : i === 7 ? CORE.mid : CORE.left;
    let ta = target.a; while (ta < open - 180) ta += 360; while (ta > open + 180) ta -= 360;
    const fold = i >= 1 && i <= 3 ? inOut(span(t, 1.22, 1.5)) : i === 4 || i === 5 ? inOut(span(t, 1.42, 1.68)) : inOut(span(t, 1.3, 1.72));
    const a = lerp(open, ta, fold);
    // Shrink onto the logo's petal.
    const g = curve(SHRINK, t); // (the whole flower also swells a little meanwhile: see HEART)
    const sx = lerp(1, target.rx / PETAL.rx, g), sy = lerp(1, target.ry / PETAL.ry, g);
    const r = (target.a * Math.PI) / 180, d = PETAL.up * (target.ry / PETAL.ry);
    const tx = lerp(0, target.c[0] - P[0] - d * Math.sin(r), g), ty = lerp(0, target.c[1] - P[1] + d * Math.cos(r), g);
    // Opacity: the first petal glows in; the others come in as they separate from it; all hand over to the logo at the end.
    const glow = 0.9 * curve(GLOW, t) * (i === 0 ? 1 : clamp((i * 45 * fan) / 40));
    const o = glow * (1 - span(t, 1.8, 1.9));
    return { transform: `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) rotate(${a.toFixed(2)}deg) scale(${sx.toFixed(4)},${sy.toFixed(4)})`, opacity: +o.toFixed(3) };
  }

  // The folded flower lands a little bigger than the logo, then settles, round Q (the heart's middle). It settles 7% big
  // (BIG): the logo stays that size in the middle of the screen and only shrinks to its own size as it slides left.
  const Q = [54, 60], BIG = 1.07;
  const heart = (t) => 1 + 0.1 * inOut(span(t, 1.3, 1.6)) - (1.1 - BIG) * inOut(span(t, 1.62, 1.8));
  // How far the petals have shrunk onto the logo's (0 → 1): measured from the shape's size in the recording.
  const SHRINK = [[1.2, 0], [1.32, 0.1], [1.38, 0.3], [1.42, 0.45], [1.5, 0.6], [1.56, 0.68], [1.62, 0.85], [1.7, 0.97], [1.76, 1]];

  // How far the logo and the name have slid left (0 → 1), as measured from the recording.
  const SLIDE = [[2.4, 0], [2.5, 0.03], [2.6, 0.09], [2.7, 0.17], [2.8, 0.33], [2.9, 0.53], [3.0, 0.73], [3.1, 0.85], [3.2, 0.93], [3.3, 0.97], [3.45, 1]];

  function mount(host, { scale = 1 } = {}) {
    const u = ++uid;
    host.innerHTML = markup(u);
    const brand = host.querySelector(".op-brand");
    brand.style.setProperty("--s", scale);
    const anims = [];
    const animate = (el, kf) => { const a = el.animate(kf, { duration: END * 1000, fill: "both" }); anims.push(a); return a; };
    // Keyframes given in seconds: [[t, props, easing to the next], …], held before the first and after the last.
    const keyframes = (frames) => {
      const kf = frames.map(([t, props, easing]) => ({ ...props, offset: Math.min(1, t / END), ...(easing ? { easing } : {}) }));
      if (kf[0].offset > 0) kf.unshift({ ...frames[0][1], offset: 0 });
      if (kf[kf.length - 1].offset < 1) kf.push({ ...frames[frames.length - 1][1], offset: 1 });
      return kf;
    };
    const track = (el, frames) => animate(el, keyframes(frames));
    // Sampled from a function of time, 60 times a second, between a and b.
    const sampled = (el, a, b, fn) => {
      const kf = [];
      for (let k = 0, n = Math.ceil((b - a) * 60); k <= n; k++) { const t = a + ((b - a) * k) / n; kf.push({ ...fn(t), offset: t / END }); }
      if (kf[0].offset > 0) kf.unshift({ ...kf[0], offset: 0 });
      if (kf[kf.length - 1].offset < 1) kf.push({ ...kf[kf.length - 1], offset: 1 });
      return animate(el, kf);
    };

    // 1. The flower. Leaning and soft as it appears, then straight and sharp.
    // Its transform-origin is the first petal's middle (for the lean); the swell is round Q, hence the translate.
    const tilt = (x) => -30 * (1 - (1 - Math.pow(1 - x, 2.2)));
    sampled(host.querySelector(".op-flower"), 0, 1.95, (t) => {
      const k = heart(t), dx = ((Q[0] - P[0]) / 108) * 100 * (1 - k), dy = ((Q[1] - (P[1] - PETAL.up)) / 108) * 100 * (1 - k);
      return { transform: `translate(${dx.toFixed(3)}%,${dy.toFixed(3)}%) rotate(${tilt(span(t, 0, 0.38)).toFixed(2)}deg) scale(${k.toFixed(4)})`,
        filter: `blur(${(4 * (1 - out(span(t, 0, 0.38)))).toFixed(2)}px)` };
    });
    host.querySelectorAll(".op-petal").forEach((p, i) => sampled(p, 0, 1.92, (t) => petalAt(i, t)));

    // 2. The logo takes over from the folded flower; the dot grows in; the orange petal swings out from behind.
    sampled(host.querySelector(".op-core"), 1.65, 2.0, (t) => ({ opacity: +inOut(span(t, 1.78, 1.9)).toFixed(3), transform: `scale(${(heart(t) / BIG).toFixed(4)})` }));
    // The whole logo is BIG until it slides, then shrinks to its own size on the way (round Q, like the swell).
    animate(host.querySelector(".op-emblem"), keyframes(SLIDE.map(([t, p]) => [t, { transform: `scale(${(BIG - (BIG - 1) * p).toFixed(4)})` }])));
    track(host.querySelector(".op-dot"), [
      [1.66, { opacity: 0, transform: "scale(0)" }, "ease-out"], [1.7, { opacity: 1 }, "ease-out"],
      [1.88, { opacity: 1, transform: "scale(1.06)" }, "ease-in-out"], [1.95, { opacity: 1, transform: "scale(1)" }],
    ]);
    // Two faint copies run ahead of it, like a fan opening, and fade once it has landed.
    const swing = (el, at, peak, gone) => track(el, [
      [at, { opacity: 0, transform: "rotate(34deg)" }, "cubic-bezier(.3,.5,.3,1)"], [at + 0.08, { opacity: peak }],
      [at + 0.3, { opacity: peak, transform: "rotate(0deg)" }], ...(gone ? [[gone, { opacity: 0, transform: "rotate(0deg)" }]] : []),
    ]);
    const [echo1, echo2] = host.querySelectorAll(".op-low-echo");
    swing(echo1, 1.84, 0.3, 2.28); swing(echo2, 1.89, 0.45, 2.3);
    swing(host.querySelector(".op-low"), 1.94, 1);

    // 3. The name draws itself in, stroke by stroke; the logo and the name slide left together, so the pair ends up centred.
    host.querySelectorAll(".op-ink path").forEach((p, k) => {
      const [, , at, len] = STROKES[k], L = p.getTotalLength() + 1;
      p.style.strokeDasharray = `${L} ${L}`;
      const t0 = NAME_AT + at * NAME_STRETCH;
      track(p, [[t0, { strokeDashoffset: `${L}` }, "cubic-bezier(.45,0,.4,1)"], [t0 + len * NAME_STRETCH, { strokeDashoffset: "0" }]]);
    });
    const nameEnd = NAME_AT + 0.77 * NAME_STRETCH; // a plain copy settles in under the strokes, so no corner is left out
    track(host.querySelector(".op-name-full"), [[nameEnd - 0.1, { opacity: 0 }], [nameEnd, { opacity: 1 }]]);

    const move = host.querySelector(".op-move"), words = host.querySelector(".op-words");
    const slide = () => (words.offsetWidth + parseFloat(getComputedStyle(move).columnGap || 0)) / 2 + 2 * scale; // the app's logo starts a touch right of centre
    const slideFrames = (dx) => keyframes(SLIDE.map(([t, p]) => [t, { transform: `translateX(${(dx * (1 - p)).toFixed(2)}px)` }]));
    const moveAnim = animate(move, slideFrames(slide()));
    // The width depends on the font: measure again once it has loaded.
    document.fonts?.ready.then(() => { if (move.isConnected) moveAnim.effect.setKeyframes(slideFrames(slide())); });

    // 4. The line fades up, word by word.
    host.querySelectorAll(".op-line span").forEach((s, k) => {
      const t = 3.18 + k * 0.035;
      track(s, [[t, { opacity: 0, transform: `translateY(${(9 * scale).toFixed(1)}px)` }, "cubic-bezier(.2,.7,.3,1)"],
        [t + 0.7, { opacity: 1, transform: "translateY(0px)" }]]);
    });

    return {
      seek(sec) { anims.forEach((a) => { a.pause(); a.currentTime = Math.max(0, Math.min(END, sec)) * 1000; }); },
      cancel() { anims.forEach((a) => a.cancel()); host.innerHTML = ""; },
      brand,
    };
  }

  window.TeaTimeOpening = { END, mount };
})();

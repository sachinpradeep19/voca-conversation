import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const ORANGE = [1, 0.373, 0.122, 1];
const RED = [0.824, 0.169, 0.169, 1];
const DOT_ORANGE = [1, 0.42, 0.15, 1];
const DOT_RED = [0.9, 0.2, 0.2, 1];

const BARS = [
  { x: -84, h: 48, c: ORANGE, dot: true, dc: DOT_ORANGE },
  { x: -56, h: 72, c: RED, dot: false },
  { x: -28, h: 96, c: ORANGE, dot: true, dc: DOT_ORANGE },
  { x: 0, h: 120, c: RED, dot: false },
  { x: 28, h: 88, c: ORANGE, dot: true, dc: DOT_RED },
  { x: 56, h: 64, c: RED, dot: false },
  { x: 84, h: 40, c: ORANGE, dot: true, dc: DOT_ORANGE },
];

function pillLayer(bar, idx, op, anim) {
  const barW = 14;
  const { x, h, c, dot, dc } = bar;
  const scaleK = anim.scale.map(([t, sy]) => ({
    t,
    s: [100, sy * 100, 100],
    i: { x: [0.42, 0.42, 0.42], y: [1, 1, 1] },
    o: { x: [0.58, 0.58, 0.58], y: [0, 0, 0] },
  }));
  const layers = [];
  const cy = 256;
  layers.push({
    ddd: 0,
    ind: idx * 2 + 1,
    ty: 4,
    nm: `Bar${idx}`,
    sr: 1,
    ks: {
      o: { a: 0, k: 100 },
      r: { a: 0, k: 0 },
      p: { a: 0, k: [256 + x, cy + h / 2, 0] },
      a: { a: 0, k: [0, h / 2, 0] },
      s: { a: 1, k: scaleK },
    },
    ao: 0,
    shapes: [
      {
        ty: "gr",
        it: [
          {
            ty: "rc",
            p: { a: 0, k: [0, 0] },
            s: { a: 0, k: [barW, h] },
            r: { a: 0, k: barW / 2 },
          },
          { ty: "fl", c: { a: 0, k: c }, o: { a: 0, k: 100 } },
          {
            ty: "tr",
            p: { a: 0, k: [0, 0] },
            a: { a: 0, k: [0, 0] },
            s: { a: 0, k: [100, 100] },
            r: { a: 0, k: 0 },
            o: { a: 0, k: 100 },
          },
        ],
      },
    ],
    ip: 0,
    op,
    st: 0,
    bm: 0,
  });
  if (dot) {
    const dotY = -h / 2 - 18;
    layers.push({
      ddd: 0,
      ind: idx * 2 + 2,
      ty: 4,
      nm: `Dot${idx}`,
      sr: 1,
      ks: {
        o: anim.dotOpacity
          ? {
              a: 1,
              k: anim.dotOpacity.map(([t, v]) => ({
                t,
                s: [v],
                i: { x: [0.42], y: [1] },
                o: { x: [0.58], y: [0] },
              })),
            }
          : { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [256 + x, cy + dotY, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      ao: 0,
      shapes: [
        {
          ty: "gr",
          it: [
            { ty: "el", p: { a: 0, k: [0, 0] }, s: { a: 0, k: [10, 10] } },
            {
              ty: "fl",
              c: { a: 0, k: dc || DOT_ORANGE },
              o: { a: 0, k: 100 },
            },
            {
              ty: "tr",
              p: { a: 0, k: [0, 0] },
              a: { a: 0, k: [0, 0] },
              s: { a: 0, k: [100, 100] },
              r: { a: 0, k: 0 },
              o: { a: 0, k: 100 },
            },
          ],
        },
      ],
      ip: 0,
      op,
      st: 0,
      bm: 0,
    });
  }
  return layers;
}

function build(name, op, anim) {
  let layers = [];
  BARS.forEach((bar, i) => {
    const barAnim = {
      scale: anim.barScales[i] || anim.barScales[0],
      dotOpacity: anim.dotOpacity,
    };
    layers = layers.concat(pillLayer(bar, i, op, barAnim));
  });
  return {
    v: "5.7.4",
    fr: 30,
    ip: 0,
    op,
    w: 512,
    h: 512,
    nm: name,
    ddd: 0,
    assets: [],
    layers,
    markers: [],
  };
}

function scaleLoop(op, min, max, phase = 0) {
  const mid = Math.floor(op / 2);
  return [
    [0 + phase, min],
    [mid, max],
    [op, min],
  ];
}

const idle = build("voca-idle", 90, {
  barScales: BARS.map((_, i) =>
    scaleLoop(90, 0.75 + (i % 3) * 0.05, 0.95 + (i % 2) * 0.08, i * 4),
  ),
});

const listening = build("voca-listening", 48, {
  barScales: BARS.map((_, i) => scaleLoop(48, 0.7, 1.15, i * 2)),
  dotOpacity: [
    [0, 70],
    [12, 100],
    [24, 70],
    [36, 100],
    [48, 70],
  ],
});

const speaking = build("voca-speaking", 36, {
  barScales: BARS.map((_, i) => scaleLoop(36, 0.65, 1.35, i * 1)),
  dotOpacity: [
    [0, 60],
    [9, 100],
    [18, 55],
    [27, 100],
    [36, 60],
  ],
});

const dir = path.join(__dirname, "..", "public", "lottie");
fs.writeFileSync(path.join(dir, "voca-idle.json"), JSON.stringify(idle));
fs.writeFileSync(path.join(dir, "voca-listening.json"), JSON.stringify(listening));
fs.writeFileSync(path.join(dir, "voca-speaking.json"), JSON.stringify(speaking));
console.log("Generated waveform Lottie files in", dir);

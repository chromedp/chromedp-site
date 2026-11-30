// Makes public/logo.json, the logo of chromedp as a Lottie animation, from
// src/assets/logo.svg. The mark of Chrome turns counterclockwise, once in 12
// seconds, and the gear around it turns clockwise and slower, once in 18
// seconds. The motion is slow, so that it does not draw the eye from the
// page. The loop lasts 36 seconds, which is 3 turns of the mark and 2 of the
// gear, so it repeats with no jump. src/scripts/logo.ts plays it on the home
// page.
// scripts/prepare.mjs runs it before each build.
//
//   node scripts/logo-lottie.mjs

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = new URL("..", import.meta.url);
const fps = 30;
const loop = 36; // seconds
const frames = fps * loop;
const gearTurns = 2; // clockwise, in one loop
const markTurns = 3; // counterclockwise, in one loop

/** color returns a color of the SVG as the RGBA of Lottie. */
function color(hex) {
  let h = hex.replace("#", "");
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1];
}

const still = (k) => ({ a: 0, k });

/** group returns a group of shapes with one fill. rule 2 is even-odd. */
function group(name, shapes, fill, rule = 1) {
  return {
    ty: "gr",
    nm: name,
    it: [
      ...shapes,
      { ty: "fl", c: still(color(fill)), o: still(100), r: rule },
      {
        ty: "tr",
        p: still([0, 0]),
        a: still([0, 0]),
        s: still([100, 100]),
        r: still(0),
        o: still(100),
        sk: still(0),
        sa: still(0),
      },
    ],
  };
}

const ellipse = (cx, cy, r) => ({ ty: "el", p: still([cx, cy]), s: still([2 * r, 2 * r]), d: 1 });
const path = (v, i, o) => ({ ty: "sh", ks: still({ c: true, v, i, o }) });

/**
 * wedge returns the path of a piece of a pie: a line from the center to the
 * first point, an arc of the circle in the direction of the clock to the
 * second point, and a line back. The arc is cubic curves of at most 90
 * degrees each, as Lottie has no arcs.
 */
function wedge(cx, cy, r, [x1, y1], [x2, y2]) {
  const a1 = Math.atan2(y1 - cy, x1 - cx);
  let delta = Math.atan2(y2 - cy, x2 - cx) - a1;
  while (delta <= 0) delta += 2 * Math.PI;
  const n = Math.ceil(delta / (Math.PI / 2));
  const step = delta / n;
  const k = (4 / 3) * Math.tan(step / 4) * r;
  const v = [[cx, cy]];
  const i = [[0, 0]];
  const o = [[0, 0]];
  for (let j = 0; j <= n; j++) {
    const t = a1 + j * step;
    v.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]);
    const tan = [-Math.sin(t), Math.cos(t)];
    i.push(j === 0 ? [0, 0] : [-k * tan[0], -k * tan[1]]);
    o.push(j === n ? [0, 0] : [k * tan[0], k * tan[1]]);
  }
  return path(v, i, o);
}

/** layer returns a layer that turns by degrees in one loop, around the center. */
function layer(ind, name, shapes, degrees, center) {
  return {
    ddd: 0,
    ind,
    ty: 4,
    nm: name,
    sr: 1,
    ks: {
      o: still(100),
      r: {
        a: 1,
        k: [
          { t: 0, s: [0], o: { x: [0], y: [0] }, i: { x: [1], y: [1] } },
          { t: frames, s: [degrees] },
        ],
      },
      p: still([...center, 0]),
      a: still([...center, 0]),
      s: still([100, 100, 100]),
    },
    ao: 0,
    shapes,
    ip: 0,
    op: frames,
    st: 0,
    bm: 0,
  };
}

const svg = readFileSync(fileURLToPath(new URL("src/assets/logo.svg", root)), "utf8");
const nums = (s) => s.match(/-?\d+(\.\d+)?/g).map(Number);
const [, , width, height] = nums(/viewBox="([^"]+)"/.exec(svg)[1]);

// The gear: one path of straight lines, and a circle that the even-odd rule
// cuts out of it.
const gearTag = /<path fill="(#[0-9A-Fa-f]+)" fill-rule="evenodd" d="([^"]+)"/.exec(svg);
if (!gearTag) throw new Error("logo.svg: no gear path");
const [outline, hole] = gearTag[2].split(/ (?=M)/);
const points = [];
const pts = nums(outline);
for (let j = 0; j < pts.length; j += 2) points.push([pts[j], pts[j + 1]]);
const zero = points.map(() => [0, 0]);
const [hx, , , hr] = nums(hole);
const center = [width / 2, height / 2];
const gear = group(
  "gear",
  [path(points, zero, zero), ellipse(center[0], center[1], hr ?? hx - center[0])],
  gearTag[1],
  2
);

// The mark of Chrome: three pieces of a pie, then the white and the blue
// circles on them. Lottie draws the first shape of a layer on top.
const pieces = [...svg.matchAll(/<path fill="(#[0-9A-Fa-f]+)" d="M([^"]+)Z"\/>/g)].map(
  ([, fill, d]) => {
    const [cx, cy, x1, y1, r, , , , , x2, y2] = nums(d);
    return group(`piece ${fill}`, [wedge(cx, cy, r, [x1, y1], [x2, y2])], fill);
  }
);
const circles = [
  ...svg.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)" fill="(#[0-9A-Fa-f]+)"\/>/g),
].map(([, cx, cy, r, fill]) => group(`circle ${fill}`, [ellipse(+cx, +cy, +r)], fill));
if (pieces.length !== 3 || circles.length !== 2) {
  throw new Error(
    `logo.svg: want 3 pieces and 2 circles, got ${pieces.length} and ${circles.length}`
  );
}

const anim = {
  v: "5.12.0",
  fr: fps,
  ip: 0,
  op: frames,
  w: width,
  h: height,
  nm: "chromedp",
  ddd: 0,
  assets: [],
  layers: [
    layer(1, "chrome", [...circles.reverse(), ...pieces], -360 * markTurns, center),
    layer(2, "gear", [gear], 360 * gearTurns, center),
  ],
};

const out = fileURLToPath(new URL("public/logo.json", root));
writeFileSync(out, JSON.stringify(anim));
console.log(`logo: wrote public/logo.json, ${frames} frames at ${fps} frames for each second`);

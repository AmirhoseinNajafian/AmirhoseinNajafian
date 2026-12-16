import { WIDTH, PAD, MONO } from "../theme.js";
import { svgDoc, text, square, pixelBorder, rect } from "../lib/svg.js";
import { baseMotionCss, delayStyle } from "../lib/motion.js";
import { icon } from "../lib/icons.js";

const SIZE = 122;
const GAP_T = 14;
const COLS = 6;

export function renderStack(profile, palette) {
  const items = profile.stack;
  const rows = Math.ceil(items.length / COLS);
  const top = PAD + 32;

  const tiles = items.map((name, i) => {
    const r = Math.floor(i / COLS);
    const inRow = Math.min(COLS, items.length - r * COLS);
    const rowWidth = inRow * SIZE + (inRow - 1) * GAP_T;
    const x = (WIDTH - rowWidth) / 2 + (i % COLS) * (SIZE + GAP_T);
    const y = top + r * (SIZE + GAP_T);
    return `<g class="pop" ${delayStyle(100 + i * 60)}>${[
      rect(x, y, SIZE, SIZE, palette.bg),
      pixelBorder(x, y, SIZE, SIZE, palette.border),
      square(x + 8, y + 8, 6, palette.levels[2 + (i % 3)]),
      icon(name, x + (SIZE - 46) / 2, y + 27, 46, palette),
      text(name, x + SIZE / 2, y + 102, { size: 13, weight: 600, fill: palette.ink, anchor: "middle" }),
    ].join("")}</g>`;
  }).join("");

  return svgDoc({
    width: WIDTH,
    height: top + rows * SIZE + (rows - 1) * GAP_T + PAD,
    title: `${profile.name} tech stack`,
    desc: items.join(", "),
    css: baseMotionCss(),
    body: text("STACK", PAD, PAD + 14, { size: 12, weight: 700, fill: palette.ink, family: MONO }) + tiles,
    palette,
  });
}

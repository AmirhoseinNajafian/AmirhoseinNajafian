import { WIDTH, PAD, CELL, GAP, MONO } from "../theme.js";
import { svgDoc, text, square, rect } from "../lib/svg.js";
import { baseMotionCss, delayStyle } from "../lib/motion.js";

export function renderStack(profile, palette) {
  const items = profile.stack;
  const col = 4;
  const tileW = Math.floor((WIDTH - PAD * 2 - GAP * (col - 1)) / col);
  const tileH = 36;
  const top = PAD + 36;

  const tiles = items
    .map((name, i) => {
      const c = i % col;
      const r = Math.floor(i / col);
      const x = PAD + c * (tileW + GAP);
      const y = top + r * (tileH + GAP);
      const delay = 100 + i * 45;
      return `<g class="pop" ${delayStyle(delay)}>
        ${rect(x, y, tileW, tileH, palette.bg)}
        ${rect(x, y, tileW, 1, palette.border)}
        ${rect(x, y + tileH - 1, tileW, 1, palette.border)}
        ${rect(x, y, 1, tileH, palette.border)}
        ${rect(x + tileW - 1, y, 1, tileH, palette.border)}
        ${square(x + 8, y + (tileH - CELL) / 2, CELL, palette.levels[2 + (i % 3)])}
        ${text(name, x + 8 + CELL + 8, y + tileH / 2 + 4, {
          size: 12,
          weight: 600,
          fill: palette.ink,
        })}
      </g>`;
    })
    .join("");

  const rows = Math.ceil(items.length / col);
  const height = top + rows * (tileH + GAP) + PAD - GAP;

  const body = [
    text("STACK", PAD, PAD + 14, {
      size: 12,
      weight: 700,
      fill: palette.ink,
      family: MONO,
      cls: "fade",
    }),
    text("technologies I work with", WIDTH - PAD, PAD + 14, {
      size: 11,
      fill: palette.faint,
      anchor: "end",
      family: MONO,
      cls: "fade",
    }),
    tiles,
  ].join("");

  return svgDoc({
    width: WIDTH,
    height,
    title: `${profile.name} tech stack`,
    desc: items.join(", "),
    css: baseMotionCss(),
    body,
    palette,
  });
}

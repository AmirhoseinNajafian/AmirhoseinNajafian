import { WIDTH, PAD, CELL, GAP, MONO } from "../theme.js";
import { svgDoc, text, square, rect } from "../lib/svg.js";
import { baseMotionCss, delayStyle } from "../lib/motion.js";

export function renderLinks(profile, palette) {
  const links = profile.links;
  const col = 4;
  const tileW = Math.floor((WIDTH - PAD * 2 - GAP * (col - 1)) / col);
  const tileH = 44;
  const top = PAD + 32;

  const tiles = links
    .map((link, i) => {
      const x = PAD + i * (tileW + GAP);
      const y = top;
      return `<g class="pop" ${delayStyle(100 + i * 70)}>
        ${rect(x, y, tileW, tileH, palette.bg)}
        ${rect(x, y, tileW, 1, palette.border)}
        ${rect(x, y + tileH - 1, tileW, 1, palette.border)}
        ${rect(x, y, 1, tileH, palette.border)}
        ${rect(x + tileW - 1, y, 1, tileH, palette.border)}
        ${square(x + 10, y + (tileH - CELL) / 2, CELL, palette.accent)}
        ${text(link.label, x + 10 + CELL + 8, y + tileH / 2 + 4, {
          size: 13,
          weight: 700,
          fill: palette.ink,
        })}
      </g>`;
    })
    .join("");

  const height = top + tileH + PAD;

  const body = [
    text("LINKS", PAD, PAD + 14, {
      size: 12,
      weight: 700,
      fill: palette.ink,
      family: MONO,
      cls: "fade",
    }),
    text("connect", WIDTH - PAD, PAD + 14, {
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
    title: `${profile.name} links`,
    desc: links.map((l) => l.label).join(", "),
    css: baseMotionCss(),
    body,
    palette,
  });
}

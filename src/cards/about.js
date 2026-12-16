import { WIDTH, PAD, CELL, MONO } from "../theme.js";
import { svgDoc, text, square, panel, wrap } from "../lib/svg.js";
import { baseMotionCss, delayStyle } from "../lib/motion.js";

const GAP_T = 14;
const TILE_H = 94;

export function renderAbout(profile, palette) {
  const top = PAD + 32;
  const tileW = (WIDTH - PAD * 2 - GAP_T) / 2;
  const tiles = profile.about.map((commit, i) => {
    const x = PAD + (i % 2) * (tileW + GAP_T);
    const y = top + Math.floor(i / 2) * (TILE_H + GAP_T);
    return `<g class="rise" ${delayStyle(120 + i * 110)}>${[
      panel(x, y, tileW, TILE_H, palette.bg, palette.border, 10),
      square(x + 16, y + 16, CELL, palette.levels[4 - (i % 3)], 'rx="2.5"'),
      text(`commit ${commit.hash}`, x + 36, y + 25, { size: 11, weight: 600, fill: palette.accent, family: MONO }),
      ...wrap(commit.message, 56).map((line, n) => text(line, x + 16, y + 50 + n * 18, { size: 13, fill: palette.soft })),
    ].join("")}</g>`;
  });
  const rows = Math.ceil(profile.about.length / 2);

  return svgDoc({
    width: WIDTH,
    height: top + rows * TILE_H + (rows - 1) * GAP_T + PAD,
    title: `About ${profile.name}`,
    desc: profile.about.map((c) => c.message).join(" "),
    css: baseMotionCss(),
    body: text("ABOUT.md", PAD, PAD + 14, { size: 12, weight: 700, fill: palette.ink, family: MONO }) + tiles.join(""),
    palette,
  });
}

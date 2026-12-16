import { HALF, PAD, MONO } from "../theme.js";
import { svgDoc, text, panel } from "../lib/svg.js";
import { baseMotionCss, delayStyle } from "../lib/motion.js";
import { icon } from "../lib/icons.js";

export function renderLanguages(profile, palette) {
  const items = profile.languages;
  const colW = (HALF - PAD * 2 - 8) / 2;
  const tiles = items.map((name, i) => {
    const x = PAD + (i % 2) * (colW + 8);
    const y = 48 + Math.floor(i / 2) * 54;
    return `<g class="pop" ${delayStyle(100 + i * 80)}>${panel(x, y, colW, 48, palette.bg, palette.border)}${icon(name, x + 14, y + 13, 22, palette)}${text(name, x + 48, y + 29, { size: 13, weight: 600, fill: palette.ink })}</g>`;
  }).join("");

  return svgDoc({
    width: HALF,
    height: 168,
    title: `${profile.name} languages`,
    desc: `Languages: ${items.join(", ")}.`,
    css: baseMotionCss(),
    body: text("LANGUAGES", PAD, PAD + 6, { size: 12, weight: 700, fill: palette.ink, family: MONO }) + tiles,
    palette,
  });
}

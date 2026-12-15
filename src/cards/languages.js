import { HALF, PAD, CELL, MONO } from "../theme.js";
import { svgDoc, text, square, rect } from "../lib/svg.js";
import { baseMotionCss, delayStyle } from "../lib/motion.js";

const H = 168;

export function renderLanguages(profile, palette) {
  const items = profile.languages;
  const rows = items
    .map((name, i) => {
      const y = 46 + i * 28;
      return `<g class="rise" ${delayStyle(90 + i * 60)}>
        ${square(PAD, y, CELL, palette.levels[4 - (i % 4)])}
        ${rect(PAD + CELL + 8, y + 3, 8 + i * 18, CELL - 4, palette.accent)}
        ${text(name, PAD + CELL + 8 + 8 + i * 18 + 8, y + 10, {
          size: 13,
          weight: 600,
          fill: palette.ink,
        })}
      </g>`;
    })
    .join("");

  const body = [
    text("LANGUAGES", PAD, PAD + 6, {
      size: 12,
      weight: 700,
      fill: palette.ink,
      family: MONO,
      cls: "fade",
    }),
    rows,
  ].join("");

  return svgDoc({
    width: HALF,
    height: H,
    title: `${profile.name} languages`,
    desc: `Languages: ${items.join(", ")}. No percentages — public repositories do not report language bytes.`,
    css: baseMotionCss(),
    body,
    palette,
  });
}

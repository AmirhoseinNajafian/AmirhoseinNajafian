import { HALF, PAD, CELL, GAP, MONO } from "../theme.js";
import { svgDoc, text, square, rect, wrap } from "../lib/svg.js";
import { baseMotionCss, delayStyle } from "../lib/motion.js";

const H = 196;

export function renderProject(project, palette, index = 0) {
  const lines = wrap(project.description, 42).slice(0, 3);
  const tags = project.tags.slice(0, 3);

  let tagX = PAD;
  const tagRow = tags
    .map((tag, i) => {
      const w = tag.length * 7 + 16;
      const el = `<g class="pop" ${delayStyle(280 + i * 60)}>
        ${rect(tagX, 148, w, 22, palette.accentSoft)}
        ${rect(tagX, 148, w, 1, palette.border)}
        ${rect(tagX, 169, w, 1, palette.border)}
        ${rect(tagX, 148, 1, 22, palette.border)}
        ${rect(tagX + w - 1, 148, 1, 22, palette.border)}
        ${text(tag, tagX + 8, 163, { size: 10, fill: palette.accent, family: MONO, weight: 600 })}
      </g>`;
      tagX += w + GAP;
      return el;
    })
    .join("");

  const body = [
    `<g class="rise" ${delayStyle(80 + index * 40)}>`,
    square(PAD, PAD + 4, CELL, palette.accent),
    text(project.name, PAD + CELL + 8, PAD + 14, {
      size: 16,
      weight: 700,
      fill: palette.ink,
    }),
    `</g>`,
    `<g class="fade" ${delayStyle(140 + index * 40)}>`,
    square(PAD, PAD + 28, 8, palette.levels[3]),
    text(project.language, PAD + 14, PAD + 36, {
      size: 11,
      fill: palette.muted,
      family: MONO,
    }),
    `</g>`,
    lines
      .map(
        (line, i) =>
          `<g class="rise" ${delayStyle(180 + i * 50)}>${text(line, PAD, 78 + i * 18, {
            size: 12,
            fill: palette.soft,
          })}</g>`
      )
      .join(""),
    tagRow,
    `<g class="fade" ${delayStyle(420)}>`,
    text("OPEN ↗", HALF - PAD, H - 18, {
      size: 11,
      fill: palette.accent,
      anchor: "end",
      family: MONO,
      weight: 700,
    }),
    `</g>`,
  ].join("");

  return svgDoc({
    width: HALF,
    height: H,
    title: project.name,
    desc: `${project.name}. ${project.description} Language: ${project.language}.`,
    css: baseMotionCss(),
    body,
    palette,
  });
}

import { WIDTH, PAD, CELL, GAP, MONO } from "../theme.js";
import { svgDoc, text, square, panel, wrap } from "../lib/svg.js";
import { baseMotionCss, delayStyle } from "../lib/motion.js";

const H = 200;

/** `wide` spans the full row, for the odd project at the end of the list. */
export function renderProject(project, palette, index = 0, wide = false) {
  const width = wide ? WIDTH : 418;
  const lines = wrap(project.description, wide ? 120 : 58).slice(0, 4);
  let tagX = PAD;
  const tagRow = project.tags.slice(0, 3).map((tag, i) => {
    const w = tag.length * 7 + 18;
    const el = `<g class="pop" ${delayStyle(380 + i * 80)}>${panel(tagX, 156, w, 22, palette.accentSoft, palette.accentSoft, 6)}${text(tag, tagX + w / 2, 171, { size: 10, fill: palette.accent, family: MONO, weight: 600, anchor: "middle" })}</g>`;
    tagX += w + GAP * 2;
    return el;
  }).join("");

  // A small contribution cluster, different for each project.
  const cluster = Array.from({ length: wide ? 40 : 0 }, (_, i) =>
    square(width - PAD - 134 + (i % 10) * 14, 130 + Math.floor(i / 10) * 14, CELL, palette.levels[(i * 7 + Math.floor(i / 10) * 3 + index) % 5] , 'rx="2.5"')
  ).join("");

  const body = [
    `<g class="rise" ${delayStyle(80 + index * 60)}>`,
    square(PAD, PAD + 4, CELL, palette.accent, 'rx="2.5"'),
    text(project.name, PAD + CELL + 8, PAD + 14, { size: 16, weight: 700, fill: palette.ink }),
    text(project.url.replace("https://", ""), PAD, PAD + 36, { size: 11, fill: palette.muted, family: MONO }),
    `</g>`,
    `<g class="rise" ${delayStyle(200 + index * 60)}>`,
    lines.map((line, i) => text(line, PAD, 82 + i * 17, { size: 12, fill: palette.soft })).join(""),
    `</g>`,
    tagRow,
    cluster,
    text("VISIT ↗", width - PAD, PAD + 14, { size: 11, fill: palette.accent, anchor: "end", family: MONO, weight: 700 }),
  ].join("");

  return svgDoc({
    width,
    height: H,
    title: project.name,
    desc: `${project.name}. ${project.description}`,
    css: baseMotionCss(),
    body,
    palette,
  });
}

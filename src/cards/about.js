import { WIDTH, PAD, CELL, GAP, MONO } from "../theme.js";
import { svgDoc, text, square, wrap } from "../lib/svg.js";
import { baseMotionCss, delayStyle } from "../lib/motion.js";

export function renderAbout(profile, palette) {
  const commits = profile.about;
  const top = PAD + 28;
  const rows = [];

  let yCursor = top;
  commits.forEach((c, i) => {
    const msgLines = wrap(c.message, 76);
    const blockH = 20 + msgLines.length * 16 + 10;
    const y = yCursor;
    const delay = 120 + i * 90;
    rows.push(`<g class="rise" ${delayStyle(delay)}>`);
    rows.push(square(PAD, y - 10, CELL, palette.accent));
    if (i < commits.length - 1) {
      rows.push(
        `<rect x="${PAD + 4}" y="${y - 10 + CELL}" width="3" height="${blockH - 4}" fill="${palette.grid}"/>`
      );
    }
    rows.push(
      text(`commit ${c.hash}`, PAD + CELL + 10, y - 2, {
        size: 11,
        fill: palette.accent,
        family: MONO,
        weight: 600,
      })
    );
    msgLines.forEach((line, li) => {
      rows.push(
        text(line, PAD + CELL + 10, y + 14 + li * 16, {
          size: 12,
          fill: palette.soft,
          family: MONO,
        })
      );
    });
    rows.push(`</g>`);
    yCursor += blockH;
  });

  const height = yCursor + PAD;

  const body = [
    text("ABOUT.md", PAD, PAD + 14, {
      size: 12,
      weight: 700,
      fill: palette.ink,
      family: MONO,
      cls: "fade",
    }),
    text("newest first", WIDTH - PAD, PAD + 14, {
      size: 11,
      fill: palette.faint,
      anchor: "end",
      family: MONO,
      cls: "fade",
    }),
    // top accent bar of squares
    Array.from({ length: 12 }, (_, i) =>
      `<g class="cell" ${delayStyle(40 + i * 30)}>${square(
        PAD + i * (CELL + GAP),
        PAD + 20,
        4,
        i % 3 === 0 ? palette.accent : palette.grid
      )}</g>`
    ).join(""),
    ...rows,
  ].join("");

  return svgDoc({
    width: WIDTH,
    height,
    title: `About ${profile.name}`,
    desc: commits.map((c) => c.message).join(" "),
    css: baseMotionCss(),
    body,
    palette,
  });
}

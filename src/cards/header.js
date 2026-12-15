import { WIDTH, PAD, CELL, GAP, MONO } from "../theme.js";
import { svgDoc, text, square, rect, esc } from "../lib/svg.js";
import { baseMotionCss, delayStyle } from "../lib/motion.js";

const H = 176;

/** Mini pixel wordmark grid for AWMIR (5×7 glyphs). */
const GLYPHS = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  W: ["10001", "10001", "10001", "10101", "10101", "01010", "01010"],
  M: ["10001", "11011", "10101", "10001", "10001", "10001", "10001"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
};

function drawWord(word, originX, originY, on, off) {
  const parts = [];
  let x = originX;
  let n = 0;
  for (const ch of word) {
    const rows = GLYPHS[ch];
    if (!rows) continue;
    for (let r = 0; r < rows.length; r++) {
      for (let c = 0; c < rows[r].length; c++) {
        const lit = rows[r][c] === "1";
        const delay = 60 + n * 12;
        parts.push(
          `<g class="cell" ${delayStyle(delay)}>${square(
            x + c * (CELL + 1),
            originY + r * (CELL + 1),
            CELL,
            lit ? on : off
          )}</g>`
        );
        n++;
      }
    }
    x += 5 * (CELL + 1) + GAP * 2;
  }
  return parts.join("");
}

export function renderHeader(profile, palette) {
  const y0 = PAD + 8;
  const body = [
    drawWord(profile.name, PAD, y0, palette.accent, palette.grid),
    `<g class="rise" ${delayStyle(200)}>`,
    text(profile.name, PAD, 122, {
      size: 13,
      weight: 700,
      fill: palette.ink,
      family: MONO,
    }),
    `</g>`,
    `<g class="rise" ${delayStyle(280)}>`,
    text(profile.role, PAD, 142, {
      size: 13,
      weight: 600,
      fill: palette.soft,
    }),
    `</g>`,
    `<g class="fade" ${delayStyle(360)}>`,
    text(`${profile.location}  ·  @${profile.username}`, PAD, 160, {
      size: 11,
      fill: palette.muted,
      family: MONO,
    }),
    `</g>`,
    `<g class="pulse">`,
    square(WIDTH - PAD - CELL, PAD + 4, CELL, palette.accent),
    `</g>`,
    text("BUILDING", WIDTH - PAD - CELL - 8, PAD + 14, {
      size: 10,
      fill: palette.faint,
      anchor: "end",
      family: MONO,
      cls: "fade",
      extra: delayStyle(400),
    }),
  ].join("");

  return svgDoc({
    width: WIDTH,
    height: H,
    title: `${profile.name} — ${profile.role}`,
    desc: `${profile.name}, ${profile.role}, based in ${profile.location}.`,
    css: baseMotionCss(),
    body,
    palette,
  });
}

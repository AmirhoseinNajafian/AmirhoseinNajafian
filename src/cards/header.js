import { readFileSync } from "node:fs";
import { WIDTH, PAD, MONO } from "../theme.js";
import { svgDoc, text, square, wrap } from "../lib/svg.js";
import { baseMotionCss, delayStyle } from "../lib/motion.js";
import { icon } from "../lib/icons.js";

const { grid } = JSON.parse(readFileSync(new URL("./portrait-grid.json", import.meta.url), "utf8"));

const PITCH = 9; // portrait: 40 × 9 = 360px
const CELL_PX = 7.6;
const H = PITCH * 40 + PAD * 2;

/** Portrait tones, index = grid value (0 background, 1 darkest … 6 lightest). Same red family as theme.js. */
const TONES = {
  light: ["#eaeef2", "#2b0a0d", "#6e1219", "#a40e26", "#e5534b", "#ff9d95", "#ffd8d5"],
  dark: ["#1b2028", "#4a1518", "#741b22", "#a81f2e", "#da3633", "#ff8b82", "#ffd8d5"],
};

/** 5×7 glyphs for the wordmark. */
const GLYPHS = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "01010"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
};

/** Background squares are static; the face builds up along diagonals. */
function portrait(palette) {
  const tones = TONES[palette.mode];
  const still = [];
  const diagonals = [];
  grid.forEach((row, r) =>
    row.forEach((v, c) => {
      const x = PAD + c * PITCH;
      const y = PAD + r * PITCH;
      still.push(square(x, y, CELL_PX, tones[0], 'rx="1.6"'));
      if (v) (diagonals[r + c] ||= []).push(square(x, y, CELL_PX, tones[v], 'rx="1.6"'));
    })
  );
  const built = diagonals
    .map((cells, d) => (cells ? `<g class="fade" ${delayStyle(150 + d * 22)}>${cells.join("")}</g>` : ""))
    .join("");
  return still.join("") + built;
}

function wordmark(word, x0, y0, palette) {
  const parts = [];
  [...word].forEach((ch, i) => {
    GLYPHS[ch]?.forEach((bits, r) =>
      [...bits].forEach((bit, c) => {
        if (bit !== "1") return;
        const col = i * 6 + c;
        parts.push(
          `<g class="cell" ${delayStyle(500 + col * 30 + r * 20)}>${square(x0 + col * 11, y0 + r * 11, 9.5, palette.accent, 'rx="2"')}</g>`
        );
      })
    );
  });
  return parts.join("");
}

export function renderHeader(profile, palette) {
  const x = PAD + 40 * PITCH + 34;
  const [role1, role2] = profile.role.split(" & ");
  const separator = Array.from({ length: 29 }, (_, i) => {
    const sq = square(x + i * 11, 209, 5, i % 4 === 0 ? palette.accent : palette.border, 'rx="1"');
    return i % 4 === 0 ? `<g class="pulse" ${delayStyle(i * 90)}>${sq}</g>` : sq;
  }).join("");

  const contacts = profile.links.map((link, i) => {
    const cx = x + (i % 2) * 150;
    const cy = 334 + Math.floor(i / 2) * 27;
    return icon(link.label, cx, cy, 14, palette) +
      text(link.short ?? link.label, cx + 22, cy + 11, { size: 12, fill: palette.soft });
  }).join("");

  const body = [
    portrait(palette),
    wordmark(profile.name, x, 42, palette),
    text(`${role1} &`, x, 150, { size: 19, weight: 700, fill: palette.ink }),
    text(role2, x, 176, { size: 19, weight: 700, fill: palette.ink }),
    separator,
    ...wrap(profile.intro, 56).map((line, i) => text(line, x, 240 + i * 19, { size: 13, fill: palette.soft })),
    square(x, 309, 9, palette.accent, 'rx="2"'),
    text(`${profile.fullName}, ${profile.location}`, x + 18, 318, { size: 12, fill: palette.muted, family: MONO }),
    contacts,
  ].join("");

  return svgDoc({
    width: WIDTH,
    height: H,
    title: `${profile.name}: ${profile.role}`,
    desc: `Square-pixel portrait of ${profile.fullName}. ${profile.intro} Based in ${profile.location}.`,
    css: baseMotionCss(),
    body,
    palette,
  });
}

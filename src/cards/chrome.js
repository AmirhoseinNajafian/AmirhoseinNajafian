import { WIDTH, PAD, CELL, GAP, MONO } from "../theme.js";
import { svgDoc, text, square } from "../lib/svg.js";
import { baseMotionCss, delayStyle } from "../lib/motion.js";
import { icon } from "../lib/icons.js";

export function renderHeading(title, palette) {
  const height = 52;
  const body = [
    `<g class="cell" ${delayStyle(40)}>${square(PAD, 20, CELL, palette.accent)}</g>`,
    text(title, PAD + CELL + 10, 31, {
      size: 14,
      weight: 700,
      fill: palette.ink,
      family: MONO,
      cls: "rise",
      extra: delayStyle(80),
    }),
  ].join("");

  return svgDoc({
    width: WIDTH,
    height,
    title,
    desc: title,
    css: baseMotionCss(),
    body,
    palette,
  });
}

export function renderFooter(profile, palette) {
  const height = 96;
  const step = CELL + GAP;
  const count = Math.floor((WIDTH - PAD * 2 + GAP) / step);
  // A contribution-style wave that keeps rolling.
  const wave = Array.from({ length: count }, (_, i) => {
    const level = 1 + Math.round(1.5 + 1.5 * Math.sin(i / 3));
    return `<g class="pulse" style="animation-delay:${-i * 110}ms">${square(PAD + i * step, 22, CELL, palette.levels[level])}</g>`;
  }).join("");
  const body = [
    wave,
    text(profile.name, PAD, 62, { size: 14, weight: 700, fill: palette.ink, family: MONO }),
    text(`${profile.role}  ·  ${profile.location}`, PAD, 80, { size: 12, fill: palette.muted }),
  ].join("");

  return svgDoc({
    width: WIDTH,
    height,
    title: `${profile.name} footer`,
    desc: `${profile.name}, ${profile.role}, ${profile.location}.`,
    css: baseMotionCss(),
    body,
    palette,
  });
}

export function renderSocial(link, palette) {
  const width = 196;
  const height = 56;
  const body = [
    `<g class="pop" ${delayStyle(60)}>
      ${icon(link.label, 18, 18, 20, palette)}
      ${text(link.label, 50, 33, {
        size: 14,
        weight: 700,
        fill: palette.ink,
      })}
    </g>`,
  ].join("");

  return svgDoc({
    width,
    height,
    title: link.label,
    desc: `${link.label}: ${link.url}`,
    css: baseMotionCss(),
    body,
    palette,
  });
}

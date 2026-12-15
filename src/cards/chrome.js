import { WIDTH, PAD, CELL, MONO } from "../theme.js";
import { svgDoc, text, square } from "../lib/svg.js";
import { baseMotionCss, delayStyle } from "../lib/motion.js";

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
  const height = 72;
  const body = [
    `<g class="pulse">${square(PAD, 30, CELL, palette.accent)}</g>`,
    text(profile.name, PAD + CELL + 10, 34, {
      size: 14,
      weight: 700,
      fill: palette.ink,
      family: MONO,
      cls: "fade",
    }),
    text(`${profile.role}  ·  ${profile.location}`, PAD + CELL + 10, 52, {
      size: 12,
      fill: palette.muted,
      cls: "fade",
      extra: delayStyle(120),
    }),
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
      ${square(16, 22, CELL, palette.accent)}
      ${text(link.label, 16 + CELL + 10, 33, {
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

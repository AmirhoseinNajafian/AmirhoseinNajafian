import { HALF, PAD, CELL, MONO } from "../theme.js";
import { svgDoc, text, square, rect } from "../lib/svg.js";
import { baseMotionCss, delayStyle } from "../lib/motion.js";

const H = 168;

export function renderStats(profile, calendar, palette) {
  const items = [
    { value: String(profile.github.publicRepos), label: "Public repos" },
    { value: String(calendar.total), label: "Contributions" },
    { value: String(profile.github.followers), label: "Followers" },
    { value: String(profile.github.following), label: "Following" },
  ];
  const colW = (HALF - PAD * 2 - 8) / 2;
  const tiles = items
    .map((item, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = PAD + col * (colW + 8);
      const y = 48 + row * 54;
      return `<g class="pop" ${delayStyle(80 + i * 70)}>
        ${rect(x, y, colW, 48, palette.bg)}
        ${rect(x, y, 3, 48, palette.accent)}
        ${square(x + 10, y + 10, CELL, palette.levels[1 + (i % 4)])}
        ${text(item.value, x + 28, y + 22, { size: 16, weight: 700, fill: palette.ink, family: MONO })}
        ${text(item.label, x + 28, y + 38, { size: 11, fill: palette.muted })}
      </g>`;
    })
    .join("");

  const body = [
    text("STATS", PAD, PAD + 6, {
      size: 12,
      weight: 700,
      fill: palette.ink,
      family: MONO,
      cls: "fade",
    }),
    tiles,
  ].join("");

  return svgDoc({
    width: HALF,
    height: H,
    title: `${profile.name} GitHub stats`,
    desc: `${profile.github.publicRepos} public repositories, ${calendar.total} contributions in the last 12 months, ${profile.github.followers} followers, ${profile.github.following} following.`,
    css: baseMotionCss(),
    body,
    palette,
  });
}

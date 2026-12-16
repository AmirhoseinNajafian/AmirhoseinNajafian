import { WIDTH, PAD, CELL, MONO } from "../theme.js";
import { svgDoc, text, square, panel } from "../lib/svg.js";
import { baseMotionCss, delayStyle } from "../lib/motion.js";

const H = 140;

/** Streaks from the fetched calendar only. Days after `today` are ignored. */
export function summarizeStreak(calendar, today = new Date().toISOString().slice(0, 10)) {
  const days = [...(calendar.contributions || [])]
    .filter((d) => d.date <= today)
    .sort((a, b) => (a.date < b.date ? -1 : 1));

  let best = 0;
  let run = 0;
  let active = 0;
  for (const day of days) {
    if (day.count > 0) {
      run += 1;
      active += 1;
      if (run > best) best = run;
    } else {
      run = 0;
    }
  }

  const yesterday = new Date(Date.parse(today) - 864e5).toISOString().slice(0, 10);
  const fresh = days.length > 0 && days[days.length - 1].date >= yesterday;

  let current = 0;
  if (fresh) for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].count > 0) current += 1;
    else if (days[i].date === today) continue;
    else break;
  }

  const last = [...days].reverse().find((d) => d.count > 0);
  return {
    current,
    best,
    active,
    total: days.reduce((sum, d) => sum + (d.count || 0), 0),
    lastDate: last ? last.date : "none",
  };
}

export function renderStreak(profile, calendar, palette) {
  const s = summarizeStreak(calendar);
  const facts = [
    { value: String(s.current), label: "Current streak" },
    { value: String(s.best), label: "Longest streak" },
    { value: String(s.active), label: "Active days" },
    { value: String(s.total), label: "Contributions" },
  ];
  const gap = 16;
  const col = (WIDTH - PAD * 2 - gap * 3) / 4;
  const tiles = facts
    .map((item, i) => {
      const x = PAD + i * (col + gap);
      return `<g class="pop" ${delayStyle(80 + i * 80)}>
        ${panel(x, 46, col, 70, palette.bg, palette.border, 10)}
        ${square(x + col - 24, 58, CELL, palette.levels[Math.min(4, 1 + i)], 'rx="2.5"')}
        ${text(item.value, x + 14, 80, { size: 22, weight: 700, fill: palette.ink, family: MONO })}
        ${text(item.label, x + 14, 102, { size: 12, fill: palette.muted })}
      </g>`;
    })
    .join("");

  const body = [
    text("STREAK", PAD, PAD + 4, {
      size: 12,
      weight: 700,
      fill: palette.ink,
      family: MONO,
      cls: "fade",
    }),
    text(`last contribution ${s.lastDate}`, WIDTH - PAD, PAD + 4, {
      size: 11,
      fill: palette.faint,
      anchor: "end",
      family: MONO,
      cls: "fade",
    }),
    tiles,
  ].join("");

  return svgDoc({
    width: WIDTH,
    height: H,
    title: `${profile.name} contribution streak`,
    desc: `Current streak: ${s.current} days. Longest streak: ${s.best} days. ${s.active} active days. ${s.total} contributions. Last contribution ${s.lastDate}.`,
    css: baseMotionCss(),
    body,
    palette,
  });
}

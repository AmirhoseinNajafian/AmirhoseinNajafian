import { WIDTH, PAD, CELL, GAP, MONO } from "../theme.js";
import { svgDoc, text, square } from "../lib/svg.js";
import { baseMotionCss, delayStyle } from "../lib/motion.js";

function toWeeks(days) {
  const weeks = [];
  let week = [];
  for (const day of days) {
    const dow = new Date(day.date + "T12:00:00Z").getUTCDay();
    if (week.length === 0 && weeks.length === 0) {
      for (let i = 0; i < dow; i++) week.push(null);
    }
    week.push(day);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length) {
    while (week.length < 7) week.push(null);
    weeks.push(week);
  }
  return weeks.slice(-53);
}

export function renderContrib(calendar, palette, profile) {
  const weeks = toWeeks(calendar.contributions || []);
  const gridX = (WIDTH - (weeks.length * (CELL + GAP) - GAP)) / 2;
  const gridY = PAD + 46;
  const step = CELL + GAP;

  const cells = [];
  let idx = 0;
  weeks.forEach((week, wi) => {
    week.forEach((day, di) => {
      const x = gridX + wi * step;
      const y = gridY + di * step;
      if (!day) {
        cells.push(square(x, y, CELL, palette.grid, 'rx="2.5"'));
        return;
      }
      const level = Math.max(0, Math.min(4, day.level ?? 0));
      const fill = level ? palette.levels[level] : palette.grid;
      const delay = 40 + (wi + di) * 14;
      cells.push(
        `<g class="cell" ${delayStyle(delay)}>${square(x, y, CELL, fill, 'rx="2.5"')}</g>`
      );
      idx++;
    });
  });

  let lastMonth = "";
  let lastX = -100;
  const months = weeks.map((week, wi) => {
    const first = week.find(Boolean);
    const key = first?.date.slice(0, 7);
    if (!key || key === lastMonth) return "";
    lastMonth = key;
    const x = gridX + wi * step;
    if (x - lastX < 30 || wi > weeks.length - 3) return "";
    lastX = x;
    const name = new Date(`${key}-15T12:00:00Z`).toLocaleString("en-US", { month: "short", timeZone: "UTC" });
    return text(name, x, gridY - 8, { size: 10, fill: palette.faint, family: MONO });
  }).join("");

  const gridW = weeks.length * step - GAP;
  const gridH = 7 * step - GAP;
  const legendY = gridY + gridH + 18;
  const height = legendY + PAD + 8;

  const legend = [0, 1, 2, 3, 4]
    .map(
      (lvl, i) =>
        square(
          WIDTH - PAD - (5 - i) * (CELL + 2) - 36,
          legendY - 9,
          CELL,
          lvl ? palette.levels[lvl] : palette.grid
        )
    )
    .join("");

  const sampleNote = calendar.sample
    ? text("Sample data", PAD + 120, PAD + 14, {
        size: 11,
        fill: palette.accent,
        family: MONO,
        weight: 700,
      })
    : "";

  const body = [
    text("CONTRIBUTIONS", PAD, PAD + 14, {
      size: 12,
      weight: 700,
      fill: palette.ink,
      family: MONO,
      cls: "fade",
    }),
    sampleNote,
    text(`${calendar.total} contributions · ${calendar.label}`, WIDTH - PAD, PAD + 14, {
      size: 11,
      fill: palette.muted,
      anchor: "end",
      family: MONO,
      cls: "fade",
    }),
    months,
    cells.join(""),
    text("Less", WIDTH - PAD - 5 * (CELL + 2) - 70, legendY, {
      size: 10,
      fill: palette.faint,
      family: MONO,
    }),
    legend,
    text("More", WIDTH - PAD, legendY, {
      size: 10,
      fill: palette.faint,
      anchor: "end",
      family: MONO,
    }),
  ].join("");

  return svgDoc({
    width: WIDTH,
    height,
    title: `${profile.name} contribution graph`,
    desc: `${calendar.total} contributions. ${calendar.sample ? "Sample data." : "Last 12 months."}`,
    css: baseMotionCss(),
    body,
    palette,
  });
}

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..", "..");
const DATA_PATH = join(ROOT, "data", "contributions.json");

function sampleCalendar() {
  const days = [];
  const today = new Date();
  // Align to Sunday start like GitHub
  const end = new Date(today);
  end.setHours(0, 0, 0, 0);
  const start = new Date(end);
  start.setDate(start.getDate() - 52 * 7 - end.getDay());

  let i = 0;
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1), i++) {
    const seed = (i * 17 + 29) % 23;
    let count = 0;
    let level = 0;
    if (seed > 18) {
      count = 8 + (seed % 5);
      level = 4;
    } else if (seed > 14) {
      count = 4;
      level = 3;
    } else if (seed > 10) {
      count = 2;
      level = 2;
    } else if (seed > 6) {
      count = 1;
      level = 1;
    }
    days.push({
      date: d.toISOString().slice(0, 10),
      count,
      level,
    });
  }
  return {
    sample: true,
    label: "Sample data",
    total: days.reduce((s, d) => s + d.count, 0),
    contributions: days,
  };
}

function normalize(raw, sample = false) {
  const contributions = Array.isArray(raw.contributions)
    ? raw.contributions
    : [];
  // Keep last ~53 weeks
  // The API returns whole calendar years, so drop days that have not happened yet.
  const today = new Date().toISOString().slice(0, 10);
  const sorted = contributions.filter((d) => d.date <= today).sort((a, b) =>
    a.date < b.date ? -1 : a.date > b.date ? 1 : 0
  );
  const lastYear = sorted.slice(-53 * 7);
  const total = lastYear.reduce((s, d) => s + (d.count || 0), 0);
  return {
    sample,
    label: sample ? "Sample data" : "Last 12 months",
    total,
    contributions: lastYear,
  };
}

export async function loadContributions(username) {
  // Live first: public third-party contributions API (no token)
  try {
    const url = `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}`;
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(12000),
    });
    if (res.ok) {
      const data = await res.json();
      const normalized = normalize(data, false);
      await mkdir(dirname(DATA_PATH), { recursive: true });
      await writeFile(
        DATA_PATH,
        JSON.stringify(
          {
            sample: false,
            fetchedAt: new Date().toISOString(),
            username,
            total: data.total,
            contributions: normalized.contributions,
          },
          null,
          2
        )
      );
      return normalized;
    }
  } catch {
    // fall through to sample
  }

  // Fetch failed: reuse the last good file
  try {
    const cached = JSON.parse(await readFile(DATA_PATH, "utf8"));
    if (cached?.contributions?.length) {
      const sample = Boolean(cached.sample);
      return normalize(cached, sample);
    }
  } catch {
    // continue
  }

  const sample = sampleCalendar();
  await mkdir(dirname(DATA_PATH), { recursive: true });
  await writeFile(
    DATA_PATH,
    JSON.stringify({ ...sample, fetchedAt: new Date().toISOString() }, null, 2)
  );
  return sample;
}

/**
 * Converts profile/avatar.jpg into a 40×40 ink grid.
 * Run: node src/build-portrait.js
 */
import sharp from "sharp";
import { writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "profile", "avatar.jpg");
const OUT = join(ROOT, "src", "cards", "portrait-grid.json");
const N = 40;

function luma(r, g, b) {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

async function load() {
  const meta = await sharp(SRC).metadata();
  const crop = { left: 100, top: 0, width: 1050, height: 1050 };
  if (crop.left + crop.width > meta.width || crop.top + crop.height > meta.height) {
    throw new Error(`Crop exceeds image ${meta.width}x${meta.height}`);
  }
  const { data, info } = await sharp(SRC)
    .extract(crop)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height, crop };
}

function suppress(data, w, h) {
  const y = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const r = data[i * 3];
    const g = data[i * 3 + 1];
    const b = data[i * 3 + 2];
    const chroma = Math.max(r, g, b) - Math.min(r, g, b);
    const lum = luma(r, g, b);
    // Guilloche lines are the only saturated pixels. Paper is pale and nearly gray.
    if (chroma > 14 && lum > 150) y[i] = 242;
    else y[i] = lum;
  }

  // Light 3×3 mean to knock down remaining paper grain. One pass only.
  const blurred = new Float32Array(w * h);
  for (let row = 0; row < h; row++) {
    for (let col = 0; col < w; col++) {
      let sum = 0;
      let n = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const yy = row + dy;
          const xx = col + dx;
          if (yy < 0 || xx < 0 || yy >= h || xx >= w) continue;
          sum += y[yy * w + xx];
          n++;
        }
      }
      blurred[row * w + col] = sum / n;
    }
  }
  return blurred;
}

function sampleGrid(lum, w, h) {
  const cells = [];
  for (let row = 0; row < N; row++) {
    const y0 = Math.floor((row * h) / N);
    const y1 = Math.floor(((row + 1) * h) / N);
    const line = [];
    for (let col = 0; col < N; col++) {
      const x0 = Math.floor((col * w) / N);
      const x1 = Math.floor(((col + 1) * w) / N);
      let sum = 0;
      let sum2 = 0;
      let n = 0;
      let dark = 0;
      for (let yy = y0; yy < y1; yy++) {
        for (let xx = x0; xx < x1; xx++) {
          const v = lum[yy * w + xx];
          sum += v;
          sum2 += v * v;
          n++;
          if (v < 200) dark++;
        }
      }
      const avg = sum / n;
      const variance = Math.max(0, sum2 / n - avg * avg);
      line.push({ avg, std: Math.sqrt(variance), darkFrac: dark / n });
    }
    cells.push(line);
  }
  return cells;
}

function quantize(cells) {
  // Paper is pale and flat. Skin is pale but stippled, so it keeps a level.
  return cells.map((line) =>
    line.map(({ avg, std, darkFrac }) => {
      const paper = avg > 226 && std < 18 && darkFrac < 0.12;
      if (paper) return 0;
      if (avg > 232 && darkFrac < 0.08) return 0;
      if (avg > 208) return 1;
      if (avg > 186) return 2;
      if (avg > 158) return 3;
      if (avg > 124) return 4;
      if (avg > 88) return 5;
      return 6;
    })
  );
}

function cleanup(grid) {
  const next = grid.map((row) => row.slice());
  const at = (r, c) => (r < 0 || c < 0 || r >= N || c >= N ? 0 : grid[r][c]);
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (grid[r][c] === 0) continue;
      let neighbors = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          if (at(r + dy, c + dx) > 0) neighbors++;
        }
      }
      // Drop isolated paper-grain specks. Keep the silhouette.
      if (neighbors <= 1 && grid[r][c] <= 2) next[r][c] = 0;
    }
  }
  return next;
}

function ascii(grid) {
  const chars = " .:-=+*#";
  return grid.map((row) => row.map((v) => chars[v] || "#").join("")).join("\n");
}

const { data, w, h, crop } = await load();
const lum = suppress(data, w, h);
const grid = cleanup(quantize(sampleGrid(lum, w, h)));
await mkdir(dirname(OUT), { recursive: true });
await writeFile(
  OUT,
  JSON.stringify({ size: N, crop, grid }, null, 0)
);
console.log(ascii(grid));
console.log("wrote", OUT);

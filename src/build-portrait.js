/**
 * profile/avatar.jpg -> 40×40 tone grid (src/cards/portrait-grid.json).
 * Run: npm run portrait   (needs sharp; the card build itself does not)
 * Cells: 0 = background, 1 (darkest) … 6 (lightest).
 */
import sharp from "sharp";
import { writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "profile", "avatar.jpg");
const OUT = join(ROOT, "src", "cards", "portrait-grid.json");
const N = 40;
const S = 8; // supersample per cell

// Coordinates below are traced on a 1092px-wide view of the photo, then scaled.
const BASE = 1092;
const CROP = { left: 100, top: 30, size: 890 };

// Hand-traced silhouette: hair, ears, jaw, neck, shoulders. Everything outside is background.
const OUTLINE = [
  [228,350],[240,285],[268,235],[292,170],[340,130],[390,105],[430,70],[500,52],[570,62],[640,68],
  [690,115],[745,140],[775,195],[815,240],[842,300],[838,380],[815,440],[800,462],[836,462],[838,520],
  [818,620],[800,655],[772,660],[755,720],[735,780],[738,860],[785,890],[880,925],[990,990],[1040,1092],
  [70,1092],[110,990],[220,920],[325,875],[355,840],[355,790],[335,740],[310,665],[283,655],[268,600],
  [248,500],[250,462],[285,466],[268,450],[240,410],
];

// Eye regions get their own tonal stretch so iris and white stay distinct.
const EYES = [[385, 488, 500, 532], [588, 488, 703, 532]];

const LEVEL_EDGES = [50, 90, 130, 174, 214]; // 5 edges -> 6 tones

const { width } = await sharp(SRC).metadata();
const k = width / BASE;
const crop = {
  left: Math.round(CROP.left * k),
  top: Math.round(CROP.top * k),
  width: Math.round(CROP.size * k),
  height: Math.round(CROP.size * k),
};
const side = N * S;

const gray = await sharp(SRC)
  .extract(crop)
  .greyscale()
  .median(7) // removes the guilloche lines and paper grain
  .resize(side, side)
  .sharpen({ sigma: 6, m1: 0.7, m2: 0.7 }) // local contrast for eyes, nose, lips
  .raw()
  .toBuffer();

const pts = OUTLINE.map(([x, y]) =>
  `${((x - CROP.left) / CROP.size) * side},${((y - CROP.top) / CROP.size) * side}`).join(" ");
const mask = await sharp(Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${side}" height="${side}"><rect width="100%" height="100%" fill="#000"/><polygon points="${pts}" fill="#fff"/></svg>`
)).greyscale().raw().toBuffer();

const grid = [];
for (let row = 0; row < N; row++) {
  const line = [];
  for (let col = 0; col < N; col++) {
    const values = [];
    let total = 0;
    for (let y = row * S; y < (row + 1) * S; y++) {
      for (let x = col * S; x < (col + 1) * S; x++) {
        total++;
        if (mask[y * side + x] > 127) values.push(gray[y * side + x]);
      }
    }
    if (values.length < total * 0.45) { line.push(0); continue; }
    values.sort((a, b) => a - b);
    const mean = values.reduce((s, v) => s + v, 0) / values.length;
    const shadow = values[Math.floor(values.length * 0.2)];
    // Lean toward the darker pixels so thin features (lids, lips, brows) survive.
    let v = mean * 0.65 + shadow * 0.35;
    v = (v - 30) * 1.2 + 14; // contrast stretch
    const cx = CROP.left + ((col + 0.5) / N) * CROP.size;
    const cy = CROP.top + ((row + 0.5) / N) * CROP.size;
    if (EYES.some(([x0, y0, x1, y1]) => cx > x0 && cx < x1 && cy > y0 && cy < y1)) {
      v = (v - 120) * 1.9 + 120;
    }
    line.push(1 + LEVEL_EDGES.filter((edge) => v > edge).length);
  }
  grid.push(line);
}

await writeFile(OUT, JSON.stringify({ size: N, crop, grid }));
// Inspection preview: light theme left, dark right (same tones as cards/header.js).
const tones = [
  ["#f6f8fa", ["#eaeef2", "#2b0a0d", "#6e1219", "#a40e26", "#e5534b", "#ff9d95", "#ffd8d5"]],
  ["#161b22", ["#1b2028", "#4a1518", "#741b22", "#a81f2e", "#da3633", "#ff8b82", "#ffd8d5"]],
];
const panels = tones.map(([bg, t], i) =>
  `<rect x="${i * 420}" width="420" height="420" fill="${bg}"/>` +
  grid.flatMap((r, y) => r.map((v, x) =>
    `<rect x="${i * 420 + 10 + x * 10}" y="${10 + y * 10}" width="8.5" height="8.5" rx="1.8" fill="${t[v]}"/>`)).join("")
).join("");
await mkdir(join(ROOT, "preview"), { recursive: true });
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="840" height="420">${panels}</svg>`))
  .png()
  .toFile(join(ROOT, "preview", "portrait-preview.png"));
console.log(grid.map((r) => r.map((v) => " #%*+-."[v]).join("")).join("\n"));

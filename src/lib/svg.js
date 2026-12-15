import { FONT, PAD, RADIUS } from "../theme.js";

export function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function rect(x, y, w, h, fill, extra = "") {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
}

export function square(x, y, size, fill, extra = "") {
  return rect(x, y, size, size, fill, extra);
}

export function text(content, x, y, opts = {}) {
  const {
    size = 13,
    weight = 400,
    fill = "#000",
    anchor = "start",
    family = FONT,
    cls = "",
    extra = "",
  } = opts;
  const classAttr = cls ? ` class="${cls}"` : "";
  return `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${classAttr} ${extra}>${esc(content)}</text>`;
}

/** Word-wrap for SVG text; returns lines of at most maxChars. */
export function wrap(str, maxChars) {
  const words = String(str).split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function pixelBorder(x, y, w, h, color, t = 1) {
  return [
    rect(x, y, w, t, color),
    rect(x, y + h - t, w, t, color),
    rect(x, y, t, h, color),
    rect(x + w - t, y, t, h, color),
  ].join("");
}

/** Decorative corner squares — contribution-graph motif. */
export function cornerMarks(w, h, color, size = 4) {
  const o = 8;
  return [
    square(o, o, size, color),
    square(w - o - size, o, size, color),
    square(o, h - o - size, size, color),
    square(w - o - size, h - o - size, size, color),
  ].join("");
}

export function cardShell(palette, w, h) {
  return [
    rect(0, 0, w, h, palette.card),
    pixelBorder(0, 0, w, h, palette.border, 1),
    cornerMarks(w, h, palette.accent, 3),
  ].join("");
}

/**
 * Final SVG document. Animations use CSS classes (not inline style=animation)
 * so prefers-reduced-motion can disable them.
 */
export function svgDoc({ width, height, title, desc, css, body, palette }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
  <title id="title">${esc(title)}</title>
  <desc id="desc">${esc(desc)}</desc>
  <defs>
    <clipPath id="cardClip">
      <rect width="${width}" height="${height}" rx="${RADIUS}" ry="${RADIUS}"/>
    </clipPath>
  </defs>
  <style><![CDATA[
${css}
  ]]></style>
  <g clip-path="url(#cardClip)">
    ${cardShell(palette, width, height)}
    ${body}
  </g>
</svg>
`;
}

export { PAD };

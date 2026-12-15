import { readdir, readFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CARD_ROOT = join(ROOT, "cards");

const FORBIDDEN = [
  /<script[\s>]/i,
  /\son[a-z]+\s*=/i,
  /javascript:/i,
  /<foreignObject[\s>]/i,
  /@import\b/i,
  /url\(\s*['"]?https?:/i,
  /href\s*=\s*['"]https?:/i,
];

function validateSvg(content, file) {
  const errors = [];
  if (!content.includes('xmlns="http://www.w3.org/2000/svg"')) {
    errors.push("missing xmlns");
  }
  if (!content.includes("role=\"img\"") && !content.includes("role='img'")) {
    errors.push('missing role="img"');
  }
  if (!/<title[\s>]/i.test(content)) {
    errors.push("missing <title>");
  }
  if (!/<style[\s>]/i.test(content) || !content.includes("prefers-reduced-motion")) {
    errors.push("missing prefers-reduced-motion guard");
  }
  for (const re of FORBIDDEN) {
    if (re.test(content)) {
      errors.push(`forbidden pattern: ${re}`);
    }
  }
  // Basic well-formedness: balanced svg tag
  const opens = (content.match(/<svg[\s>]/gi) || []).length;
  const closes = (content.match(/<\/svg>/gi) || []).length;
  if (opens !== 1 || closes !== 1) {
    errors.push(`svg tag balance open=${opens} close=${closes}`);
  }
  return errors.map((e) => `${file}: ${e}`);
}

async function collectSvgs(dir, out = []) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const ent of entries) {
    const p = join(dir, ent.name);
    if (ent.isDirectory()) await collectSvgs(p, out);
    else if (ent.name.endsWith(".svg")) out.push(p);
  }
  return out;
}

async function main() {
  const files = await collectSvgs(CARD_ROOT);
  if (!files.length) {
    console.error("No SVG files found in cards/. Run npm run generate first.");
    process.exit(1);
  }

  let failed = 0;
  for (const file of files) {
    const content = await readFile(file, "utf8");
    const errors = validateSvg(content, file.replace(ROOT + "\\", "").replace(ROOT + "/", ""));
    if (errors.length) {
      failed += errors.length;
      for (const e of errors) console.error("✖", e);
    } else {
      console.log("✔", file.replace(ROOT, ".").replace(/\\/g, "/"));
    }
  }

  if (failed) {
    console.error(`\nValidation failed with ${failed} issue(s).`);
    process.exit(1);
  }
  console.log(`\nValidated ${files.length} SVG files.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

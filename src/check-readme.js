import { existsSync, readFileSync } from "node:fs";

const md = readFileSync("README.md", "utf8");
const refs = [...md.matchAll(/\.\/cards\/(light|dark)\/([\w.-]+\.svg)/g)].map(
  (m) => `cards/${m[1]}/${m[2]}`
);
const unique = [...new Set(refs)];
const missing = unique.filter((p) => !existsSync(p));
const hrefs = [...md.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
const names = unique.map((p) => p.split("/").pop());
const required = [
  "header.svg",
  "about.svg",
  "stack.svg",
  "stats.svg",
  "languages.svg",
  "streak.svg",
  "contrib.svg",
  "projects-heading.svg",
  "project-awmir.svg",
  "project-gramph.svg",
  "project-factormee.svg",
  "social-instagram.svg",
  "social-github.svg",
  "social-linkedin.svg",
  "social-email.svg",
  "footer.svg",
];
const absent = required.filter((name) => !names.includes(name));
const light = unique.filter((p) => p.includes("/light/")).length;
const dark = unique.filter((p) => p.includes("/dark/")).length;

console.log(
  JSON.stringify(
    {
      svgRefs: unique.length,
      light,
      dark,
      missing,
      absent,
      hrefs,
      pictures: (md.match(/<picture>/g) || []).length,
      tables: (md.match(/<table>/g) || []).length,
    },
    null,
    2
  )
);

if (missing.length || absent.length || light !== dark) process.exit(1);

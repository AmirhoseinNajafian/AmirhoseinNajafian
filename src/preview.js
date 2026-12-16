import { createServer } from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { profile } from "./config.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PREVIEW = join(ROOT, "preview");
const PORT = Number(process.env.PORT) || 4173;

const CARDS = [
  "header",
  "about",
  "stack",
  "stats",
  "languages",
  "streak",
  "contrib",
  "projects-heading",
  "project-awmir",
  "project-gramph",
  "project-factormee",
  "social-instagram",
  "social-github",
  "social-linkedin",
  "social-email",
  "footer",
];

function img(mode, name, alt) {
  return `<img src="/cards/${mode}/${name}.svg" alt="${alt}" />`;
}

function assembled(mode) {
  return `
    <div class="stack">
      ${img(mode, "header", "Header")}
      ${img(mode, "about", "About")}
      ${img(mode, "stack", "Stack")}
      <div class="pair">
        <figure data-mode="${mode}">${img(mode, "stats", "Stats")}</figure>
        <figure data-mode="${mode}">${img(mode, "languages", "Languages")}</figure>
      </div>
      ${img(mode, "streak", "Streak")}
      ${img(mode, "contrib", "Contributions")}
      ${img(mode, "projects-heading", "Projects")}
      <div class="pair">
        <figure data-mode="${mode}">${img(mode, "project-awmir", "AWMIR.IR")}</figure>
        <figure data-mode="${mode}">${img(mode, "project-gramph", "GRAMPH")}</figure>
      </div>
      <div class="pair">
        <figure data-mode="${mode}">${img(mode, "project-factormee", "Factormee")}</figure>
        <figure data-mode="${mode}"></figure>
      </div>
      <div class="socials">
        ${img(mode, "social-instagram", "Instagram")}
        ${img(mode, "social-github", "GitHub")}
        ${img(mode, "social-linkedin", "LinkedIn")}
        ${img(mode, "social-email", "Email")}
      </div>
      ${img(mode, "footer", "Footer")}
    </div>`;
}

function page() {
  const rows = CARDS.map(
    (name) => `
    <section class="row">
      <h2>${name}</h2>
      <div class="pair">
        <figure data-mode="light">
          <figcaption>Light</figcaption>
          <img src="/cards/light/${name}.svg" alt="${name} light" />
        </figure>
        <figure data-mode="dark">
          <figcaption>Dark</figcaption>
          <img src="/cards/dark/${name}.svg" alt="${name} dark" />
        </figure>
      </div>
    </section>`
  ).join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${profile.name} — SVG card preview</title>
  <style>
    :root { color-scheme: light dark; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif;
      background: #e6edf3;
      color: #1f2328;
    }
    body.dark-page { background: #010409; color: #e6edf3; }
    header {
      position: sticky; top: 0; z-index: 10;
      display: flex; gap: 12px; align-items: center; justify-content: space-between;
      padding: 14px 20px;
      background: rgba(255,255,255,0.92);
      border-bottom: 1px solid #d0d7de;
      backdrop-filter: blur(8px);
    }
    body.dark-page header {
      background: rgba(13,17,23,0.92);
      border-bottom-color: #30363d;
    }
    h1 { font-size: 15px; margin: 0; font-weight: 700; letter-spacing: 0.02em; }
    .controls { display: flex; gap: 8px; flex-wrap: wrap; }
    button {
      border: 1px solid #d0d7de;
      background: #f6f8fa;
      color: inherit;
      padding: 6px 10px;
      font: inherit;
      font-size: 12px;
      cursor: pointer;
    }
    body.dark-page button { background: #161b22; border-color: #30363d; }
    button.active { outline: 2px solid #cf222e; outline-offset: 1px; }
    main { max-width: 920px; margin: 0 auto; padding: 24px 16px 64px; }
    .row { margin-bottom: 28px; }
    h2 {
      font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase;
      color: #656d76; margin: 0 0 10px;
    }
    body.dark-page h2 { color: #8b949e; }
    .pair { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    @media (max-width: 800px) { .pair { grid-template-columns: 1fr; } }
    figure { margin: 0; padding: 12px; border: 1px solid #d0d7de; background: #ffffff; }
    figure[data-mode="dark"] { background: #0d1117; border-color: #30363d; }
    figcaption {
      font-size: 10px; letter-spacing: 0.06em; text-transform: uppercase;
      margin-bottom: 8px; color: #656d76;
    }
    figure[data-mode="dark"] figcaption { color: #8b949e; }
    img { display: block; width: 100%; height: auto; }
    .note { font-size: 12px; color: #656d76; margin-top: 4px; }
    .stack img { margin-bottom: 12px; }
    .stack .pair { margin-bottom: 12px; }
    .stack figure { padding: 0; border: 0; background: transparent; }
    .socials { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 12px; }
    .socials img { margin: 0; }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>${profile.name} · square SVG cards</h1>
      <div class="note">GitHub-width preview · light &amp; dark side by side</div>
    </div>
    <div class="controls">
      <button type="button" id="btn-light" class="active">Page: light</button>
      <button type="button" id="btn-dark">Page: dark</button>
      <button type="button" id="btn-reload">Reload SVGs</button>
    </div>
  </header>
  <main>
    <section class="row">
      <h2>Assembled profile</h2>
      <div class="pair">
        <figure data-mode="light"><figcaption>Light</figcaption>${assembled("light")}</figure>
        <figure data-mode="dark"><figcaption>Dark</figcaption>${assembled("dark")}</figure>
      </div>
    </section>
    ${rows}
  </main>
  <script>
    const body = document.body;
    const lightBtn = document.getElementById('btn-light');
    const darkBtn = document.getElementById('btn-dark');
    lightBtn.onclick = () => {
      body.classList.remove('dark-page');
      lightBtn.classList.add('active');
      darkBtn.classList.remove('active');
    };
    darkBtn.onclick = () => {
      body.classList.add('dark-page');
      darkBtn.classList.add('active');
      lightBtn.classList.remove('active');
    };
    document.getElementById('btn-reload').onclick = () => {
      document.querySelectorAll('img').forEach((img) => {
        const u = new URL(img.src);
        u.searchParams.set('t', Date.now());
        img.src = u.toString();
      });
    };
  </script>
</body>
</html>`;
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".svg": "image/svg+xml",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
};

async function main() {
  await mkdir(PREVIEW, { recursive: true });
  const html = page();
  await writeFile(join(PREVIEW, "index.html"), html, "utf8");

  const serve = process.argv.includes("--serve") || process.argv.includes("-s");
  console.log(`Wrote preview/index.html`);

  if (!serve) {
    console.log(`Open: ${join(PREVIEW, "index.html")}`);
    console.log(`Or run: npm run preview -- --serve`);
    return;
  }

  const server = createServer(async (req, res) => {
    try {
      let urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
      if (urlPath === "/") urlPath = "/preview/index.html";
      const filePath = join(ROOT, urlPath.replace(/^\//, ""));
      if (!filePath.startsWith(ROOT)) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
      }
      const data = await readFile(filePath);
      res.writeHead(200, {
        "Content-Type": MIME[extname(filePath)] || "application/octet-stream",
        "Cache-Control": "no-store",
      });
      res.end(data);
    } catch {
      res.writeHead(404);
      res.end("Not found");
    }
  });

  server.listen(PORT, "127.0.0.1", () => {
    console.log(`Preview server: http://127.0.0.1:${PORT}/`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

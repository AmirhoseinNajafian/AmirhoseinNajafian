import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { profile } from "./config.js";
import { getPalette } from "./theme.js";
import { loadContributions } from "./lib/fetch-contrib.js";
import { loadGitHubUser } from "./lib/fetch-user.js";
import { esc } from "./lib/svg.js";
import { renderHeader } from "./cards/header.js";
import { renderAbout } from "./cards/about.js";
import { renderStack } from "./cards/stack.js";
import { renderProject } from "./cards/project.js";
import { renderContrib } from "./cards/contrib.js";
import { renderLinks } from "./cards/links.js";
import { renderStats } from "./cards/stats.js";
import { renderLanguages } from "./cards/languages.js";
import { renderStreak } from "./cards/streak.js";
import { renderHeading, renderFooter, renderSocial } from "./cards/chrome.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

const isWide = (i) => i === profile.projects.length - 1 && profile.projects.length % 2 === 1;

function picture(name, alt, width = "100%") {
  return `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./cards/dark/${name}.svg" />
  <img src="./cards/light/${name}.svg" width="${width}" alt="${esc(alt)}" />
</picture>`;
}

// No whitespace inside <a>: GitHub would draw it as a stray underline beside the card.
function linkedPicture(href, name, alt, width = "100%") {
  return `<a href="${href}">${picture(name, alt, width).replace(/\n\s*/g, "")}</a>`;
}

function buildReadme() {
  const who = `${profile.name}, ${profile.role}, ${profile.location}`;
  const g = profile.github;
  const projects = profile.projects
    .map((p, i) => linkedPicture(p.url, `project-${p.id}`, `${p.name}: ${p.description}`, isWide(i) ? "100%" : "49%"))
    .join("\n");
  const socials = profile.links
    .map((link) => linkedPicture(link.url, `social-${link.id}`, link.label, "23%"))
    .join("\n");

  const sections = [
    picture("header", `Square-pixel portrait of ${profile.fullName}. ${who}. ${profile.intro}`),
    picture("about", `About me: ${profile.about.map((c) => c.message).join(" ")}`),
    picture("stack", `Tech stack: ${profile.stack.join(", ")}`),
    [
      picture("stats", `GitHub stats: ${g.publicRepos} public repositories, ${g.followers} followers, ${g.following} following`, "49%"),
      picture("languages", `Languages: ${profile.languages.join(", ")}`, "49%"),
    ].join("\n"),
    picture("streak", `${profile.name} contribution streak`),
    picture("contrib", `${profile.name} contribution graph`),
    `${picture("projects-heading", "Projects")}\n\n${projects}`,
    socials,
    picture("footer", who),
  ];

  return `<div align="center">\n\n${sections.join("\n\n<br/><br/>\n\n")}\n\n</div>\n`;
}

async function writeCard(mode, name, svg) {
  const dir = join(ROOT, "cards", mode);
  await mkdir(dir, { recursive: true });
  const path = join(dir, `${name}.svg`);
  await writeFile(path, svg, "utf8");
  return path;
}

async function main() {
  profile.github = await loadGitHubUser(profile.username, profile.github);
  const calendar = await loadContributions(profile.username);
  const modes = ["light", "dark"];
  const written = [];

  for (const mode of modes) {
    const palette = getPalette(mode);
    const cards = [
      ["header", renderHeader(profile, palette)],
      ["about", renderAbout(profile, palette)],
      ["stack", renderStack(profile, palette)],
      ["stats", renderStats(profile, calendar, palette)],
      ["languages", renderLanguages(profile, palette)],
      ["streak", renderStreak(profile, calendar, palette)],
      ["projects-heading", renderHeading("PROJECTS", palette)],
      ["contrib", renderContrib(calendar, palette, profile)],
      ["links", renderLinks(profile, palette)],
      ["footer", renderFooter(profile, palette)],
      ...profile.projects.map((p, i) => [
        `project-${p.id}`,
        renderProject(p, palette, i, isWide(i)),
      ]),
      ...profile.links.map((link) => [
        `social-${link.id}`,
        renderSocial(link, palette),
      ]),
    ];

    for (const [name, svg] of cards) {
      written.push(await writeCard(mode, name, svg));
    }
  }

  const readme = buildReadme();
  await writeFile(join(ROOT, "README.md"), readme, "utf8");

  console.log(`Rendered ${written.length} SVG cards.`);
  console.log(
    calendar.sample
      ? "Contribution data: Sample data (labeled on card)."
      : `Contribution data: ${calendar.total} contributions (real data).`
  );
  console.log("Wrote README.md");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

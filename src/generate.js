import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { profile } from "./config.js";
import { getPalette } from "./theme.js";
import { loadContributions } from "./lib/fetch-contrib.js";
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

function picture(name, alt, width = "100%") {
  return `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./cards/dark/${name}.svg" />
  <img src="./cards/light/${name}.svg" width="${width}" alt="${alt}" />
</picture>`;
}

function linkedPicture(href, name, alt, width = "100%") {
  return `<a href="${href}">
  ${picture(name, alt, width)}
</a>`;
}

function cell(inner, width) {
  return `<td width="${width}" valign="top">${inner}</td>`;
}

function buildReadme() {
  const projectRows = [];
  for (let i = 0; i < profile.projects.length; i += 2) {
    const left = profile.projects[i];
    const right = profile.projects[i + 1];
    const leftCell = cell(
      linkedPicture(left.url, `project-${left.id}`, left.name, "100%"),
      "49%"
    );
    const rightCell = right
      ? cell(
          linkedPicture(right.url, `project-${right.id}`, right.name, "100%"),
          "49%"
        )
      : `<td width="49%"></td>`;
    projectRows.push(`<tr>\n${leftCell}\n${rightCell}\n</tr>`);
  }

  const socialCells = profile.links
    .map((link) =>
      cell(
        linkedPicture(link.url, `social-${link.id}`, link.label, "100%"),
        "23%"
      )
    )
    .join("\n");

  return `<div align="center">

${picture("header", `${profile.name}, ${profile.role}, ${profile.location}`, "100%")}

<br/>

${picture("about", `About ${profile.name}: building AWMIR.IR, learning full-stack development, Factormee and GRAMPH, started in ${profile.startYear}`, "100%")}

<br/>

${picture("stack", `Tech stack: ${profile.stack.join(", ")}`, "100%")}

<br/>

<table>
<tr>
${cell(picture("stats", `${profile.name} GitHub stats: ${profile.github.publicRepos} public repositories, ${profile.github.followers} ${profile.github.followers === 1 ? "follower" : "followers"}, ${profile.github.following} following`, "100%"), "49%")}
${cell(picture("languages", `Languages: ${profile.languages.join(", ")}. No percentages because public repositories report no language bytes.`, "100%"), "49%")}
</tr>
</table>

<br/>

${picture("streak", `${profile.name} contribution streak from the public calendar`, "100%")}

<br/>

${picture("projects-heading", "Projects", "100%")}

<br/>

<table>
${projectRows.join("\n")}
</table>

<br/>

<table>
<tr>
${socialCells}
</tr>
</table>

<br/>

${picture("footer", `${profile.name}, ${profile.role}, ${profile.location}`, "100%")}

</div>
`;
}

async function writeCard(mode, name, svg) {
  const dir = join(ROOT, "cards", mode);
  await mkdir(dir, { recursive: true });
  const path = join(dir, `${name}.svg`);
  await writeFile(path, svg, "utf8");
  return path;
}

async function main() {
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
        renderProject(p, palette, i),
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
      : `Contribution data: ${calendar.total} contributions (live).`
  );
  console.log("Wrote README.md");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

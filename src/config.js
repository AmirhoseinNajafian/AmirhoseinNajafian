/** Profile content — only facts provided by the user (no invented stats). */

export const profile = {
  username: "AmirhoseinNajafian",
  name: "AWMIR",
  role: "Student Developer & Independent Digital Product Builder",
  location: "Iran",
  // GitHub account created 2025-05-09; used for the oldest about commit line.
  startYear: 2025,
  about: [
    {
      hash: "a4f2c1",
      message:
        "Building independent digital products and developing my personal platform, AWMIR.IR.",
    },
    {
      hash: "9b81e0",
      message:
        "Learning full-stack web development, backend engineering, JavaScript, Node.js, and database management.",
    },
    {
      hash: "3c7d55",
      message:
        "Built Factormee, a Persian invoice management platform, and worked on music and content platforms such as GRAMPH.",
    },
    {
      hash: "1e0a09",
      message:
        "Started exploring programming and building web projects in 2025.",
    },
  ],
  stack: [
    "HTML5",
    "CSS3",
    "JavaScript",
    "Node.js",
    "Express.js",
    "SQLite",
    "Socket.IO",
    "Git",
    "GitHub",
    "Figma",
    "Python",
  ],
  projects: [
    {
      id: "awmir",
      name: "AWMIR.IR",
      url: "https://awmir.ir",
      description:
        "My personal music and content platform, built around identity, music, content, and a custom backend-driven administration system.",
      language: "JavaScript",
      tags: ["Personal Platform", "Music", "Backend"],
    },
    {
      id: "gramph",
      name: "GRAMPH",
      url: "https://gramph.ir",
      description:
        "A modern music streaming and discovery platform inspired by a clean, immersive listening experience.",
      // No public repo language available — aligned with confirmed web stack.
      language: "JavaScript",
      tags: ["Music", "Streaming", "UI/UX"],
    },
    {
      id: "factormee",
      name: "Factormee",
      url: "https://factormee.ir",
      description:
        "A Persian online invoice creation and management platform designed for individuals and businesses.",
      language: "JavaScript",
      tags: ["SaaS", "Invoicing", "Productivity"],
    },
  ],
  /** Verified from api.github.com/users/AmirhoseinNajafian on 2026-12-16. */
  github: {
    publicRepos: 3,
    followers: 1,
    following: 1,
  },
  /** Programming languages I use. Public repos report no language bytes, so this card has no percentages. */
  languages: ["JavaScript", "HTML5", "CSS3", "Python"],
  links: [
    {
      id: "instagram",
      label: "Instagram",
      url: "https://www.instagram.com/awmiromm/",
    },
    {
      id: "github",
      label: "GitHub",
      url: "https://github.com/AmirhoseinNajafian",
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      url: "https://www.linkedin.com/in/amirhosein-najafian-289345451/",
    },
    {
      id: "email",
      label: "Email",
      url: "mailto:awmirhoseinnajafian@gmail.com",
    },
  ],
};

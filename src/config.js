/** Profile content — only facts provided by the user (no invented stats). */

export const profile = {
  username: "AmirhoseinNajafian",
  name: "AWMIR",
  role: "Student Developer & Independent Digital Product Builder",
  location: "Iran",
  fullName: "Amirhosein Najafian",
  intro:
    "I turn ideas into practical products. My work spans web and backend development, product design and user experience, and I keep learning.",
  about: [
    { hash: "a4f2c1", message: "I am a student developer interested in software development and technology." },
    { hash: "9b81e0", message: "I build independent digital products and web platforms, and enjoy turning ideas into practical products." },
    { hash: "3c7d55", message: "My work includes backend development, web development, product design and user experience." },
    { hash: "1e0a09", message: "I am continuously learning and improving my development skills." },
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
        "A personal music and content platform built around music, identity, content, and a custom backend-driven administration system.",
      tags: ["Personal Platform", "Music", "Backend"],
    },
    {
      id: "gramph",
      name: "GRAMPH",
      url: "https://gramph.ir",
      description:
        "A music streaming and discovery platform focused on creating a clean and enjoyable music experience.",
      tags: ["Music", "Streaming", "UI/UX"],
    },
    {
      id: "factormee",
      name: "Factormee",
      url: "https://factormee.ir",
      description:
        "A Persian invoicing and productivity platform designed to make creating and managing invoices easier.",
      tags: ["SaaS", "Invoicing", "Productivity"],
    },
  ],
  /** Fallback only: the build reads live counts from the GitHub API when it can. */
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
      short: "@awmiromm",
    },
    {
      id: "github",
      label: "GitHub",
      url: "https://github.com/AmirhoseinNajafian",
      short: "GitHub",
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

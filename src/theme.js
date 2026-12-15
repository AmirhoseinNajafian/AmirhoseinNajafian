/** Original red contribution-graph palette (light + dark). */

export const WIDTH = 850;
export const HALF = 418;
export const CELL = 11;
export const GAP = 3;
export const RADIUS = 2;
export const PAD = 24;

export const FONT =
  "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
export const MONO =
  "ui-monospace,SFMono-Regular,SFMono-Regular,Consolas,'Liberation Mono',Menlo,monospace";

/** Red heat ramp: empty → max, contribution-graph style. */
export const palettes = {
  light: {
    mode: "light",
    bg: "#ffffff",
    card: "#f6f8fa",
    border: "#d0d7de",
    ink: "#1f2328",
    soft: "#424a53",
    muted: "#656d76",
    faint: "#8c959f",
    grid: "#eaeef2",
    accent: "#cf222e",
    accentSoft: "#ffebe9",
    levels: ["#ebedf0", "#ffcece", "#ff8b82", "#e5534b", "#cf222e"],
    githubBg: "#ffffff",
  },
  dark: {
    mode: "dark",
    bg: "#0d1117",
    card: "#161b22",
    border: "#30363d",
    ink: "#e6edf3",
    soft: "#c9d1d9",
    muted: "#8b949e",
    faint: "#6e7681",
    grid: "#21262d",
    accent: "#f85149",
    accentSoft: "#3d1214",
    levels: ["#161b22", "#4a1518", "#9e1a2e", "#da3633", "#f85149"],
    githubBg: "#0d1117",
  },
};

export function getPalette(mode) {
  return palettes[mode] || palettes.dark;
}

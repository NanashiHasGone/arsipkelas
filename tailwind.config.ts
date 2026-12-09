import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["selector", '[data-theme="dark"]'],
  safelist: [
    "tone-red",
    "tone-yellow",
    "tone-blue",
    "tone-green",
    "tone-purple",
    "tone-neutral",
  ],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./hooks/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "var(--paper)",
        surface: "var(--surface)",
        ink: "var(--ink)",
        "ink-hover": "var(--ink-hover)",
        muted: "var(--muted)",
        faint: "var(--faint)",
        line: "var(--line)",
        strong: "var(--strong)",
        accent: "var(--accent)",
        "accent-soft": "var(--accent-soft)",
        danger: "var(--danger)",
        "danger-soft": "var(--danger-soft)",
        hero: "var(--hero)",
        "on-hero": "var(--on-hero)",
        "signal-red": "var(--red)",
        "on-signal-red": "var(--on-red)",
        "signal-red-soft": "var(--red-soft)",
        "signal-yellow": "var(--yellow)",
        "on-signal-yellow": "var(--on-yellow)",
        "signal-yellow-soft": "var(--yellow-soft)",
        "signal-blue": "var(--blue)",
        "on-signal-blue": "var(--on-blue)",
        "signal-blue-soft": "var(--blue-soft)",
        "signal-green": "var(--green)",
        "on-signal-green": "var(--on-green)",
        "signal-green-soft": "var(--green-soft)",
        "signal-purple": "var(--purple)",
        "on-signal-purple": "var(--on-purple)",
        "signal-purple-soft": "var(--purple-soft)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      maxWidth: {
        shell: "55rem",
      },
    },
  },
  plugins: [],
};

export default config;

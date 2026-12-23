import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Visual de caderno. As cores vêm de variáveis CSS (globals.css), que
        // trocam no modo escuro. "ink-*" são os tons de papel (fundos e linhas);
        // "paper" é a tinta do texto; "gold" é o azul de caneta usado como
        // destaque; "margin" é a linha vermelha de margem do caderno.
        ink: {
          DEFAULT: "rgb(var(--c-ink-800) / <alpha-value>)",
          900: "rgb(var(--c-ink-900) / <alpha-value>)",
          800: "rgb(var(--c-ink-800) / <alpha-value>)",
          700: "rgb(var(--c-ink-700) / <alpha-value>)",
          600: "rgb(var(--c-ink-600) / <alpha-value>)"
        },
        paper: {
          DEFAULT: "rgb(var(--c-paper) / <alpha-value>)",
          dim: "rgb(var(--c-paper-dim) / <alpha-value>)"
        },
        gold: {
          DEFAULT: "rgb(var(--c-gold) / <alpha-value>)",
          light: "rgb(var(--c-gold-light) / <alpha-value>)",
          dim: "rgb(var(--c-gold-dim) / <alpha-value>)"
        },
        margin: "rgb(var(--c-margin) / <alpha-value>)",
        moss: "rgb(var(--c-moss) / <alpha-value>)"
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "Georgia", "serif"],
        body: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"]
      },
      maxWidth: {
        narrow: "42rem",
        medium: "56rem",
        wide: "72rem"
      },
      keyframes: {
        rise: {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        }
      },
      animation: {
        rise: "rise .6s cubic-bezier(.16,1,.3,1) both"
      }
    }
  },
  plugins: []
};

export default config;

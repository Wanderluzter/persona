import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Visual de caderno: os nomes ficaram, as cores viraram papel e tinta.
        // "ink-*" são os tons de papel (fundos e linhas); "paper" é a tinta do texto;
        // "gold" é o azul de caneta-tinteiro usado como destaque; "margin" é a
        // linha vermelha de margem do caderno.
        ink: {
          DEFAULT: "#F7F3EA",
          900: "#F2EDE2",
          800: "#F7F3EA",
          700: "#ECE6D9",
          600: "#DCD4C4"
        },
        paper: {
          DEFAULT: "#262420",
          dim: "#6B665D"
        },
        gold: {
          DEFAULT: "#2F4B7C",
          light: "#3E5F98",
          dim: "#8796B3"
        },
        margin: "#D27C6B",
        moss: "#4E6B4F"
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

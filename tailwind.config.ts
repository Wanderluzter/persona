import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#14171F",
          900: "#0D0F15",
          800: "#14171F",
          700: "#1B1F2A",
          600: "#262B38"
        },
        paper: {
          DEFAULT: "#ECE9E1",
          dim: "#B9B6AC"
        },
        gold: {
          DEFAULT: "#C98A2C",
          light: "#E0AC5C",
          dim: "#8A611F"
        },
        moss: "#5C7A5E"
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

import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        parchment: "#f6f0e3",
        ink: "#2d231c",
        bronze: "#8f6744",
        olive: "#365446",
        clay: "#c7b39c",
      },
      boxShadow: {
        card: "0 24px 60px rgba(67, 45, 28, 0.12)",
      },
    },
  },
  plugins: [],
};

export default config;

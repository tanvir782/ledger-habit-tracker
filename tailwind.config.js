/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "#EDE7DA",
        paperDark: "#E2DACA",
        ink: "#232323",
        inkFaint: "#6B655A",
        rust: "#B5502D",
        moss: "#5C6B4F",
        brass: "#A8863F",
        line: "#C9C0AC",
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        body: ["IBM Plex Sans", "system-ui", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
      borderRadius: {
        stamp: "50%",
      },
    },
  },
  plugins: [],
};

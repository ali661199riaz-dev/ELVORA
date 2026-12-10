import colors from "tailwindcss/colors";

/*
  ELVORA brand colours (from "ELVORA - Logo system v1"):
    Elvora Emerald  #0F3D3E  -> brand-600 (main colour: buttons, links, dark sections)
    Champagne Gold  #D9B779  -> accent-400 (highlights, badges, icons on dark)
    Ivory           #F7F4EE  -> ivory (page background)
  "slate" is switched to warm stone greys so the whole site matches the
  emerald + gold look (no cold blue-grey anywhere).
*/
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#EEF5F4",
          100: "#D6E8E6",
          200: "#AACFCC",
          300: "#74ADA9",
          400: "#3F8582",
          500: "#1F5E5D",
          600: "#0F3D3E",
          700: "#0B3233",
          800: "#082728",
          900: "#061D1E",
          950: "#031112",
        },
        accent: {
          50: "#FBF7EF",
          100: "#F5ECD9",
          200: "#EDDBB5",
          300: "#E4C994",
          400: "#D9B779",
          500: "#C9A15A",
          600: "#A98243",
          700: "#8C6A35",
          800: "#6E532E",
          900: "#5A4427",
        },
        ivory: { DEFAULT: "#F7F4EE", dark: "#EDE6D8" },
        slate: colors.stone,
      },
      fontFamily: {
        sans: ['"Inter"', "system-ui", "-apple-system", '"Segoe UI"', "Roboto", "Helvetica", "Arial", "sans-serif"],
        display: ['"Marcellus"', "Georgia", '"Times New Roman"', "serif"],
      },
    },
  },
  plugins: [],
};

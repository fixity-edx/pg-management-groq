/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      boxShadow: {
        soft: "0 14px 50px rgba(0,0,0,.35)",
        ring: "0 0 0 1px rgba(148,163,184,.14), 0 18px 60px rgba(0,0,0,.45)"
      },
      borderRadius: { panel: "28px" }
    },
  },
  plugins: [],
}

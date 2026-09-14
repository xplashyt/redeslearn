import type { Config } from "tailwindcss";
// Rotulo y apagado superan 4.5:1 sobre rack y panel. Naranja y link llevan texto blanco o rack; riel solo delimita piezas.
const config: Config = {
 content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
 theme: { extend: {
  colors: { rack: "#EDF3F1", panel: "#FFFFFF", riel: "#C1D3CE", rotulo: "#173D36", apagado: "#4C6962", naranja: "#A53D17", link: "#176B5B", parazul: "#3E86C4", parcafe: "#9A6A45",
   "check-bg": "#EDF3F1", "check-paper": "#FFFFFF", "check-ink": "#173D36", "check-muted": "#4C6962", "check-line": "#C1D3CE", "check-accent": "#176B5B" },
  fontFamily: { display: ["var(--fuente-display)", "sans-serif"], datos: ["var(--fuente-datos)", "monospace"] },
  borderRadius: { puerto: "3px" }, letterSpacing: { serigrafia: "0.16em" },
 } }, plugins: [],
};
export default config;

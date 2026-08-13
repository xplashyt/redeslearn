import type { Config } from "tailwindcss";

/**
 * Regla de contraste de este proyecto (superficie oscura, valores medidos sobre `rack`):
 *
 *   rotulo  #E6E3D8 sobre rack #141A18 -> 14.6:1   texto de cualquier tamaño
 *   apagado #93A09A sobre rack #141A18 ->  7.3:1   texto pequeño secundario, sí
 *   apagado #93A09A sobre panel #1E2724 ->  6.1:1  texto pequeño secundario, sí
 *   naranja #F26B21 sobre rack #141A18 ->  5.6:1   texto pequeño, sí; nunca al revés
 *   link    #4FC27A sobre rack #141A18 ->  8.5:1   solo LEDs, estados y rótulos cortos
 *
 * Al revés (naranja o link como FONDO) el texto encima va siempre en `rack`,
 * nunca en `rotulo`: rotulo sobre naranja queda en 2.6:1 y es ilegible.
 * parazul y parcafe existen solo para la cinta de pares T568B: no llevan texto encima.
 */
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        rack: "#141A18",
        panel: "#1E2724",
        riel: "#2C3733",
        rotulo: "#E6E3D8",
        apagado: "#93A09A",
        naranja: "#F26B21",
        link: "#4FC27A",
        parazul: "#3E86C4",
        parcafe: "#9A6A45",
      },
      fontFamily: {
        display: ["var(--fuente-display)", "system-ui", "sans-serif"],
        datos: ["var(--fuente-datos)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        none: "0px",
        puerto: "2px",
      },
      letterSpacing: {
        serigrafia: "0.18em",
      },
    },
  },
  plugins: [],
};

export default config;

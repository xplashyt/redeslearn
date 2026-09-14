import type { Metadata } from "next";
import { Chakra_Petch, Share_Tech_Mono } from "next/font/google";
import { PLANS } from "@/lib/plans";
import "./globals.css";

const display = Chakra_Petch({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--fuente-display",
  display: "swap",
});

const datos = Share_Tech_Mono({
  subsets: ["latin"],
  weight: "400",
  variable: "--fuente-datos",
  display: "swap",
});

export const metadata: Metadata = {
  title: "RedesLearn — cursos de redes, de ponchar un cable a enrutar una empresa",
  description: `${PLANS.length} cursos en video sobre redes de computadores: ${PLANS.map((plan) => plan.name).join(", ")}. Pago único en pesos colombianos.`,
  metadataBase: new URL("https://redeslearn.co"),
  openGraph: {
    title: "RedesLearn",
    description:
      "Cursos de redes de computadores, de lo básico a lo avanzado. Pago único, acceso por correo.",
    locale: "es_CO",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CO" className={`${display.variable} ${datos.variable}`}>
      <body className="bg-rack font-display text-rotulo antialiased">{children}</body>
    </html>
  );
}

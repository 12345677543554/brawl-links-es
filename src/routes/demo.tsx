import { createFileRoute } from "@tanstack/react-router";
import { VisualJourney } from "@/components/VisualJourney";

export const Route = createFileRoute("/demo")({
  head: () => ({
    meta: [
      { title: "Brawl Stars a todo color | Demo visual de GAMETUIN" },
      { name: "description", content: "Una historia visual de GAMETUIN entre escenarios cartoon, personajes de Brawl Stars y colores vivos, con movimiento suave al desplazarte." },
      { property: "og:title", content: "Brawl Stars a todo color | GAMETUIN" },
      { property: "og:description", content: "Explora una demo narrativa de tres escenas: el mundo, el equipo y la celebración." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&display=swap" }],
  }),
  component: VisualJourney,
});
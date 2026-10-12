import type { MetadataRoute } from "next";

/** Permet d'installer CyberPath sur l'écran d'accueil et de l'ouvrir en plein écran, comme une application. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CyberPath",
    short_name: "CyberPath",
    description: "Apprendre la cybersécurité pas à pas : leçons, quiz, révision espacée, labs et veille.",
    lang: "fr",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0f766e",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}

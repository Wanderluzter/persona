import type { MetadataRoute } from "next";

// Faz o Persona instalável no celular (Android: "Instalar app"; iPhone:
// Compartilhar → "Adicionar à Tela de Início"). O app instalado abre direto
// no estúdio, onde você escreve.
export default function manifest(): MetadataRoute.Manifest {
  const name = process.env.SITE_NAME || "Persona";
  return {
    name,
    short_name: name,
    description: "Write and publish from anywhere.",
    id: "/admin",
    start_url: "/admin",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#F2EDE2",
    theme_color: "#F7F3EA",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
    ],
    shortcuts: [{ name: "New post", url: "/admin/posts/new" }]
  };
}

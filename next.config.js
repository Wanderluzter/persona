/** @type {import('next').NextConfig} */

// Sites que podem mostrar o Persona numa janela (iframe). Por padrão, só o
// portfólio. Para trocar, defina EMBED_ORIGINS na Vercel (separe com espaço).
const embedOrigins = (process.env.EMBED_ORIGINS || "https://leobotelho.vercel.app")
  .split(/[\s,]+/)
  .filter(Boolean);

const common = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }
];

const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" }
    ]
  },
  eslint: {
    ignoreDuringBuilds: true
  },
  async headers() {
    const noFrame = [
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
      { key: "X-Frame-Options", value: "DENY" }
    ];
    return [
      // Páginas públicas: podem aparecer dentro do portfólio, e de nenhum outro site.
      {
        source: "/:path*",
        headers: [
          ...common,
          { key: "Content-Security-Policy", value: `frame-ancestors 'self' ${embedOrigins.join(" ")}` }
        ]
      },
      // Estúdio, login e API: nunca dentro de outro site. (A última regra vence.)
      { source: "/admin", headers: noFrame },
      { source: "/admin/:path*", headers: noFrame },
      { source: "/api/:path*", headers: noFrame },
      // O service worker não pode ficar velho em cache.
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] }
    ];
  }
};

module.exports = nextConfig;

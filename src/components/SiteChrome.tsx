"use client";

import { usePathname } from "next/navigation";

/** Esconde o cabeçalho e o rodapé do site na janela embutida (/embed) e no estúdio (/admin), que tem o próprio menu. */
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/embed") || pathname?.startsWith("/admin")) return null;
  return <>{children}</>;
}

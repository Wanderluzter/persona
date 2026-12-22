import AdminNav from "@/components/AdminNav";
import { getOwner } from "@/lib/auth";

export const metadata = { title: "Studio", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // O middleware já barra quem não é o dono; aqui só pegamos o e-mail para o menu.
  const owner = await getOwner();

  return (
    <div className="min-h-screen bg-ink-900">
      <AdminNav email={owner?.email ?? null} />
      <div className="mx-auto max-w-wide px-4 py-8 sm:px-6 sm:py-10">{children}</div>
    </div>
  );
}

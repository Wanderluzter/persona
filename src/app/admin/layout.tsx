import Providers from "@/components/Providers";
import AdminNav from "@/components/AdminNav";

export const metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Providers>
      <div className="min-h-screen bg-ink-900">
        <AdminNav />
        <div className="mx-auto max-w-wide px-6 py-10">{children}</div>
      </div>
    </Providers>
  );
}

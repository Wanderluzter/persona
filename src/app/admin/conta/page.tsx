import { mustChangePassword, requireOwnerPage } from "@/lib/auth";
import ChangePasswordForm from "@/components/ChangePasswordForm";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const owner = await requireOwnerPage({ allowTemporary: true });
  const temporary = mustChangePassword(owner);

  return (
    <div className="mx-auto max-w-sm py-6">
      <p className="eyebrow mb-3">Account</p>
      <h1 className="mb-3 font-display text-3xl text-paper">
        {temporary ? "Choose your password" : "Change password"}
      </h1>
      <p className="mb-8 text-sm text-paper-dim">
        {temporary
          ? "You signed in with a temporary password. Pick your own before writing; the temporary one stops working."
          : "Use at least 12 characters. A short sentence you can remember works well."}
      </p>
      <ChangePasswordForm email={owner.email ?? ""} temporary={temporary} />
    </div>
  );
}

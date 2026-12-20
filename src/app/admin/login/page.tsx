import { redirect } from "next/navigation";
import { hasSession } from "@/lib/auth/guards";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export default async function AdminLoginPage() {
  if (await hasSession("admin")) redirect("/admin");
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-16">
      <AdminLoginForm />
    </main>
  );
}

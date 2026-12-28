import { redirect } from "next/navigation";
import { hasSession } from "@/lib/auth/guards";
import { AsciiField } from "@/components/ascii/AsciiField";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export default async function AdminLoginPage() {
  if (await hasSession("admin")) redirect("/admin");
  return (
    <main className="relative isolate flex min-h-dvh items-center justify-center px-4 py-16">
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <AsciiField tone="night" />
      </div>
      <AdminLoginForm />
    </main>
  );
}

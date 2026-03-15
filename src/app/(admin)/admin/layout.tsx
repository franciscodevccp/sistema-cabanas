import { auth, signOut } from "@/lib/auth";
import { AdminShell } from "./admin-shell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  async function signOutAction() {
    "use server";
    await signOut({ redirectTo: "/admin/login" });
  }

  if (session?.user) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
        <AdminShell user={session.user} signOutAction={signOutAction}>
          {children}
        </AdminShell>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <main>{children}</main>
    </div>
  );
}

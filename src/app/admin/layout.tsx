import { AdminShell } from "@/components/admin/admin-shell";
import { auth, signOut } from "@/lib/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  async function handleSignOut() {
    "use server";
    await signOut({ redirectTo: "/admin/login" });
  }

  // Login page renders without the shell chrome.
  if (!session?.user) {
    return <>{children}</>;
  }

  return <AdminShell onSignOut={handleSignOut}>{children}</AdminShell>;
}

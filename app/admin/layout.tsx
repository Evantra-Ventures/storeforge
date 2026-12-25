import AdminShell from "@/components/admin/AdminShell";
import { getDashboardProfile } from "@/lib/auth/dashboard-profile";
import { redirect } from "next/navigation";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // The admin console is a role-protected area, unlike the public storefront.
  const profile = await getDashboardProfile();

  if (!profile) {
    redirect("/login");
  }

  if (!["admin", "super_admin", "platform_admin"].includes(profile.role || "")) {
    redirect("/dashboard");
  }

  return <AdminShell>{children}</AdminShell>;
}

import DashboardShell from "@/components/dashboard/DashboardShell";
import { getDashboardProfile } from "@/lib/auth/dashboard-profile";
import { redirect } from "next/navigation";

const ADMIN_ROLES = ["admin", "super_admin", "platform_admin"];
const MERCHANT_ROLES = ["store_owner", "owner"];

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getDashboardProfile();

  if (!profile) {
    redirect("/login");
  }

  if (profile.role === "customer") {
    redirect("/my-orders");
  }

  const isAdmin = ADMIN_ROLES.includes(profile.role || "");
  const isMerchant = MERCHANT_ROLES.includes(profile.role || "");

  if (!isAdmin && !isMerchant) {
    redirect("/my-orders");
  }

  // Admins may not have a store of their own; they still get the shared
  // dashboard shell. Merchants without a store finish onboarding first.
  if (!profile.tenant_id && !isAdmin) {
    redirect("/onboarding");
  }

  return <DashboardShell isAdmin={isAdmin}>{children}</DashboardShell>;
}

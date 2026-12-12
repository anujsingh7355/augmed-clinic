import { redirect } from "next/navigation";
import { requireAdminSession } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Dashboard",
};

export default async function AdminPage() {
  await ensureSeeded();
  const admin = await requireAdminSession();
  if (!admin) {
    redirect("/admin/login");
  }

  return <AdminDashboardClient adminName={admin.name} adminEmail={admin.email} />;
}

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyAdminCookie } from "@/lib/admin-auth";
import AdminDashboard from "@/components/AdminDashboard";

const COOKIE = "beta_admin";

export default async function AdminPage() {
  const store = await cookies();
  if (!verifyAdminCookie(store.get(COOKIE)?.value)) {
    redirect("/admin/login");
  }
  return <AdminDashboard />;
}

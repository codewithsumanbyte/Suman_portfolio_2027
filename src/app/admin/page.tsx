import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getStorageStatus } from "@/lib/portfolio-store";
import { AdminDashboard } from "@/components/admin/admin-dashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  const storageStatus = getStorageStatus();
  return (
    <AdminDashboard
      initialAuthed={authenticated}
      storageStatus={storageStatus}
    />
  );
}

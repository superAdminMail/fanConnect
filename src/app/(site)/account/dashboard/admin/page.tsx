import AdminDashboard from "@/src/components/admin/AdminDashboard";
import { getPendingSupportReceipts } from "@/src/lib/services/admin/pending-support-receipts";

const AdminDashboardPage = async () => {
  const pendingReceipts = await getPendingSupportReceipts();

  return <AdminDashboard pendingReceipts={pendingReceipts} />;
};

export default AdminDashboardPage;

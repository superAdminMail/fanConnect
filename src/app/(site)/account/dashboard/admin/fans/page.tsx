import AdminFansTable from "@/src/components/admin/fans/AdminFansTable";
import { getAdminFans } from "@/src/lib/services/fetch-admin-fans";

const AdminFansPage = async () => {
  const initialData = await getAdminFans();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">All Fans</h1>
        <p className="text-sm text-muted-foreground">
          View and manage fans registered across all campaigns.
        </p>
      </div>

      <AdminFansTable data={initialData} />
    </div>
  );
};

export default AdminFansPage;

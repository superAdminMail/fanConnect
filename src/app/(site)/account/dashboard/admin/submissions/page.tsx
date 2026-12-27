import { getAdminSubmissions } from "@/src/lib/services/fetch-admin-submissions";
import { AdminSubmissionsClient } from "@/src/components/admin/registration-submissions/AdminSubmissionsClient";

const AdminSubmissionsPage = async () => {
  const initialData = await getAdminSubmissions();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">All Registrations</h1>
        <p className="text-sm text-muted-foreground">
          Manage and review fan registrations across all campaigns.
        </p>
      </div>

      <AdminSubmissionsClient initialData={initialData} />
    </div>
  );
};

export default AdminSubmissionsPage;

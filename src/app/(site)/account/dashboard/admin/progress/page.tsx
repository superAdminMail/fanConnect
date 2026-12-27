import { getAdminProgress } from "@/src/lib/services/fetch-admin-progress";
import { AdminProgressClient } from "@/src/components/admin/fan-progress/AdminProgressClient";

const AdminProgressPage = async () => {
  const initialData = await getAdminProgress();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Registration Progress
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage progress stages, instructions, and fulfilment updates for
          approved registrations.
        </p>
      </div>

      <AdminProgressClient initialData={initialData} />
    </div>
  );
};

export default AdminProgressPage;

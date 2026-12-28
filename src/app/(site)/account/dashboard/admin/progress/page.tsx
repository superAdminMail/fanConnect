import { getAdminProgress } from "@/src/lib/services/fetch-admin-progress";
import { AdminProgressClient } from "@/src/components/admin/fan-progress/AdminProgressClient";

type AdminProgressPageProps = {
  searchParams: Promise<{
    registrationId?: string;
  }>;
};

const AdminProgressPage = async ({ searchParams }: AdminProgressPageProps) => {
  const [{ registrationId }, initialData] = await Promise.all([
    searchParams,
    getAdminProgress(),
  ]);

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

      <AdminProgressClient
        initialData={initialData}
        selectedRegistrationId={registrationId}
      />
    </div>
  );
};

export default AdminProgressPage;

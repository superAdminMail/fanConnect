import { getAdminFulfilment } from "@/src/lib/services/fetch-admin-fulfilment";
import { AdminFulfilmentClient } from "@/src/components/admin/fulfilment/AdminFulfilmentClient";

const AdminFulfilmentPage = async () => {
  const initialData = await getAdminFulfilment();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Prize Fulfilment</h1>
        <p className="text-sm text-muted-foreground">
          Manage assigned prizes, prepare deliveries, coordinate collections,
          and track prize fulfilment through completion.
        </p>
      </div>

      <AdminFulfilmentClient initialData={initialData} />
    </div>
  );
};

export default AdminFulfilmentPage;

import { getAdminPaymentDestinations } from "@/src/lib/services/fetch-admin-payment-destinations";
import PaymentDestinationsClient from "./_components/paymentDestinationsClient";

const PaymentDestinationsPage = async () => {
  const initialData = await getAdminPaymentDestinations();

  return <PaymentDestinationsClient initialData={initialData} />;
};

export default PaymentDestinationsPage;

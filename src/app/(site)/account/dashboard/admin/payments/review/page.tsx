import SupportReceiptsReview from "@/src/components/admin/payments/SupportReceiptsReview";
import { getSupportReceiptsForReview } from "@/src/lib/services/receipts/support-receipts-review";

const SupportReceiptsReviewPage = async () => {
  const result = await getSupportReceiptsForReview();

  if (!result.success) {
    return (
      <div className="rounded-xl border p-6">
        <p className="text-sm text-muted-foreground">{result.message}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Support Receipt Review
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Verify fan contributions and confirm payments received.
        </p>
      </div>

      <SupportReceiptsReview receipts={result.data} />
    </div>
  );
};

export default SupportReceiptsReviewPage;

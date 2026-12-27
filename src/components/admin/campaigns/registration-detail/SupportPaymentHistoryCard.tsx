import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import type { AdminCampaignRegistrationDetailDTO } from "@/src/lib/types/dto/admin-campaign-registration-detail.dto";
import {
  DetailItem,
  formatDate,
  StatusBadge,
} from "./registration-detail-shared";

type SupportPaymentHistoryCardProps = {
  payments: AdminCampaignRegistrationDetailDTO["supportPayments"];
};

export function SupportPaymentHistoryCard({
  payments,
}: SupportPaymentHistoryCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Support Payment History</CardTitle>
      </CardHeader>

      <CardContent>
        {payments.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No support payments have been submitted.
          </p>
        ) : (
          <div className="space-y-5">
            {payments.map((payment) => (
              <div key={payment.id} className="space-y-4 rounded-lg border p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-lg font-semibold">
                      {payment.currency} {payment.amount}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Submitted {formatDate(payment.submittedAt)}
                    </p>
                  </div>

                  <StatusBadge status={payment.status} />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <DetailItem
                    label="Payment method"
                    value={payment.paymentMethod.replaceAll("_", " ")}
                  />
                  <DetailItem
                    label="Payment reference"
                    value={payment.paymentReference}
                  />
                  <DetailItem
                    label="Reviewed"
                    value={
                      payment.reviewedAt
                        ? formatDate(payment.reviewedAt)
                        : "Not reviewed"
                    }
                  />
                  <DetailItem label="Reviewed by" value={payment.reviewedBy} />
                </div>

                {payment.fanNote && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium">Fan note</p>
                    <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                      {payment.fanNote}
                    </p>
                  </div>
                )}

                {payment.adminNote && (
                  <div className="space-y-1 rounded-md bg-muted/50 p-3">
                    <p className="text-sm font-medium">Admin note</p>
                    <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                      {payment.adminNote}
                    </p>
                  </div>
                )}

                <div className="space-y-2 border-t pt-4">
                  <h4 className="text-sm font-medium">Payment evidence</h4>

                  <div className="space-y-1">
                    <p className="break-all text-sm font-medium">
                      {payment.proof.originalName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {payment.proof.mimeType}
                    </p>
                  </div>

                  {payment.proof.url ? (
                    <a
                      href={payment.proof.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex text-sm font-medium text-primary underline underline-offset-4"
                    >
                      View payment evidence
                    </a>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Evidence preview is unavailable.
                    </p>
                  )}
                </div>

                {payment.bankAccount && (
                  <div className="space-y-3 border-t pt-4">
                    <h4 className="text-sm font-medium">Bank account used</h4>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <DetailItem
                        label="Account display name"
                        value={payment.bankAccount.displayName}
                      />
                      <DetailItem
                        label="Bank"
                        value={payment.bankAccount.bankName}
                      />
                      <DetailItem
                        label="Account name"
                        value={payment.bankAccount.accountName}
                      />
                      <DetailItem
                        label="Account number"
                        value={payment.bankAccount.accountNumber}
                      />
                    </div>
                  </div>
                )}

                {payment.cryptoWallet && (
                  <div className="space-y-3 border-t pt-4">
                    <h4 className="text-sm font-medium">Crypto wallet used</h4>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <DetailItem
                        label="Wallet display name"
                        value={payment.cryptoWallet.displayName}
                      />
                      <DetailItem
                        label="Coin"
                        value={`${payment.cryptoWallet.coinName} (${payment.cryptoWallet.coinSymbol})`}
                      />
                      <DetailItem
                        label="Network"
                        value={payment.cryptoWallet.network}
                      />
                      <DetailItem
                        label="Wallet address"
                        value={payment.cryptoWallet.walletAddress}
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

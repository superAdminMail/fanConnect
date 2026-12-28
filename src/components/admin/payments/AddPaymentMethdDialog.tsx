"use client";

import { useEffect, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Wallet, Building2, ExternalLink } from "lucide-react";

import { getSubmissionPaymentMethodsAction } from "@/src/actions/admin/payments/wrapper/fetch-submission-payment-methods";
import { assignSubmissionPaymentMethodAction } from "@/src/actions/admin/payments/assign-submission-payment-method";

import type {
  SubmissionPaymentMethodsDTO,
  SubmissionPaymentMethod,
} from "@/src/lib/types/dto/submission-payment-methods.dto";

import { Label } from "../../ui/label";
import { Button } from "../../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";

type AddPaymentDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  submissionId: string;
  onSuccess?: () => void;
};

export function AddPaymentDialog({
  open,
  onOpenChange,
  submissionId,
  onSuccess,
}: AddPaymentDialogProps) {
  const router = useRouter();

  const [data, setData] = useState<SubmissionPaymentMethodsDTO | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<
    SubmissionPaymentMethod | ""
  >("");
  const [destinationId, setDestinationId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    async function loadPaymentMethods() {
      setIsLoading(true);
      setLoadError(false);
      setData(null);
      setPaymentMethod("");
      setDestinationId("");

      try {
        const result = await getSubmissionPaymentMethodsAction(submissionId);

        if (cancelled) return;

        if (!result.success) {
          setLoadError(true);
          toast.error(result.message);
          return;
        }

        setData(result.data);

        if (result.data.assignment) {
          setPaymentMethod(result.data.assignment.paymentMethod);
          setDestinationId(
            result.data.assignment.bankAccountId ??
              result.data.assignment.cryptoWalletId ??
              "",
          );
        }
      } catch {
        if (!cancelled) {
          setLoadError(true);
          toast.error("Unable to load payment methods.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadPaymentMethods();

    return () => {
      cancelled = true;
    };
  }, [open, submissionId]);

  const hasAssignment = !!data?.assignment;

  const noDestinations =
    !!data && data.bankAccounts.length === 0 && data.cryptoWallets.length === 0;

  const selectedBankAccount =
    paymentMethod === "BANK_TRANSFER"
      ? data?.bankAccounts.find((account) => account.id === destinationId)
      : undefined;

  const selectedCryptoWallet =
    paymentMethod === "CRYPTO"
      ? data?.cryptoWallets.find((wallet) => wallet.id === destinationId)
      : undefined;

  function handlePaymentMethodChange(value: string) {
    if (value !== "BANK_TRANSFER" && value !== "CRYPTO") {
      setPaymentMethod("");
      setDestinationId("");
      return;
    }

    setPaymentMethod(value);
    setDestinationId("");
  }

  function handleSave() {
    if (!paymentMethod || !destinationId) {
      toast.error("Select a payment method and destination.");
      return;
    }

    startTransition(async () => {
      try {
        const result = await assignSubmissionPaymentMethodAction({
          submissionId,
          paymentMethod,
          destinationId,
        });

        if (!result.success) {
          toast.error(result.message);
          return;
        }

        toast.success(result.message);
        onOpenChange(false);
        onSuccess?.();
        router.refresh();
      } catch {
        toast.error("Unable to assign payment method.");
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {hasAssignment ? "Change Payment Method" : "Assign Payment Method"}
          </DialogTitle>

          <DialogDescription>
            {hasAssignment
              ? "Change the payment destination currently assigned to this approved registration."
              : "Select an existing payment destination for this approved registration. This assigns the destination; it does not record a payment."}
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="size-6 animate-spin text-muted-foreground" />
          </div>
        ) : loadError ? (
          <div className="py-6 text-center text-sm text-muted-foreground">
            Unable to load payment destinations. Close this dialog and try
            again.
          </div>
        ) : !data ? (
          <div className="py-6 text-center text-sm text-muted-foreground">
            Payment destinations are not available.
          </div>
        ) : noDestinations ? (
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
              No payment methods configured for this campaign yet. Configure a
              payment method before assigning one to this fan.
            </p>

            <Button
              className="w-full"
              onClick={() =>
                router.push("/account/dashboard/admin/payments/destinations")
              }
            >
              Configure Payment Methods
              <ExternalLink className="ml-2 size-4" />
            </Button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="rounded-lg border bg-muted/30 p-3">
              <p className="text-xs text-muted-foreground">Registration</p>
              <p className="font-medium">{data.submission.fanName}</p>
              <p className="text-sm text-muted-foreground">
                {data.submission.referenceCode}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {data.submission.campaignName}
              </p>
            </div>

            <div className="space-y-2">
              <Label>Payment Method</Label>

              <Select
                value={paymentMethod}
                onValueChange={(value) =>
                  handlePaymentMethodChange(value ?? "")
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select payment method" />
                </SelectTrigger>

                <SelectContent>
                  {data.bankAccounts.length > 0 && (
                    <SelectItem value="BANK_TRANSFER">
                      <Building2 className="mr-2 size-4" />
                      Bank Transfer
                    </SelectItem>
                  )}

                  {data.cryptoWallets.length > 0 && (
                    <SelectItem value="CRYPTO">
                      <Wallet className="mr-2 size-4" />
                      Cryptocurrency
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            {paymentMethod && (
              <div className="space-y-2">
                <Label>Payment Destination</Label>

                <Select
                  value={destinationId}
                  onValueChange={(value) => setDestinationId(value ?? "")}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select destination" />
                  </SelectTrigger>

                  <SelectContent>
                    {paymentMethod === "BANK_TRANSFER"
                      ? data.bankAccounts.map((account) => (
                          <SelectItem key={account.id} value={account.id}>
                            {account.displayName} — {account.bankName}
                          </SelectItem>
                        ))
                      : data.cryptoWallets.map((wallet) => (
                          <SelectItem key={wallet.id} value={wallet.id}>
                            {wallet.displayName} — {wallet.coinSymbol}
                          </SelectItem>
                        ))}
                  </SelectContent>
                </Select>

                {selectedBankAccount && (
                  <div className="space-y-1 rounded-lg border p-3 text-sm">
                    <p className="font-medium">
                      {selectedBankAccount.bankName}
                    </p>
                    <p>Account Name: {selectedBankAccount.accountName}</p>
                    <p>Account Number: {selectedBankAccount.accountNumber}</p>
                    <p>Currency: {selectedBankAccount.currency}</p>
                    <p>Country: {selectedBankAccount.country}</p>

                    {selectedBankAccount.instructions && (
                      <p className="text-muted-foreground">
                        {selectedBankAccount.instructions}
                      </p>
                    )}
                  </div>
                )}

                {selectedCryptoWallet && (
                  <div className="space-y-3 rounded-lg border p-3 text-sm">
                    <div>
                      <p className="font-medium">
                        {selectedCryptoWallet.displayName}
                      </p>
                      <p className="text-muted-foreground">
                        {selectedCryptoWallet.coinName} (
                        {selectedCryptoWallet.coinSymbol}) ·{" "}
                        {selectedCryptoWallet.network}
                      </p>
                    </div>

                    <p className="break-all font-mono text-xs">
                      {selectedCryptoWallet.walletAddress}
                    </p>

                    {selectedCryptoWallet.qrCodeFileAsset?.url && (
                      <div className="relative size-40 overflow-hidden rounded-lg border bg-white">
                        <Image
                          src={selectedCryptoWallet.qrCodeFileAsset.url}
                          alt={`${selectedCryptoWallet.displayName} QR code`}
                          fill
                          sizes="160px"
                          className="object-contain p-2"
                        />
                      </div>
                    )}

                    {selectedCryptoWallet.instructions && (
                      <p className="text-muted-foreground">
                        {selectedCryptoWallet.instructions}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {data.submission.suggestedAmount && (
              <p className="text-xs text-muted-foreground">
                Campaign minimum contribution: {data.submission.supportCurrency}{" "}
                {data.submission.suggestedAmount}
              </p>
            )}
          </div>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            Cancel
          </Button>

          {data && !noDestinations && (
            <Button
              type="button"
              onClick={handleSave}
              disabled={
                isPending || isLoading || !paymentMethod || !destinationId
              }
            >
              {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
              {hasAssignment ? "Update Assignment" : "Assign Payment"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

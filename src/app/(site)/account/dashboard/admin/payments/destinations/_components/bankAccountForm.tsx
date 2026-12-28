"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save, X } from "lucide-react";
import { toast } from "sonner";
import {
  bankAccountSchema,
  type BankAccountInput,
} from "@/src/lib/zodValidations/bank-payment-destination";
import {
  createCampaignBankAccountAction,
  updateCampaignBankAccountAction,
} from "@/src/actions/admin/payments/bank-payment-destinations";

type BankAccount = {
  id: string;
  bankName: string;
  displayName: string;
  accountName: string;
  accountNumber: string;
  currency: string;
  country: string;
  instructions: string | null;
};

type BankAccountFormProps = {
  campaignId: string;
  account?: BankAccount;
  onSuccess: () => void;
  onCancel: () => void;
};

const inputClassName =
  "h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring";

const textareaClassName =
  "min-h-24 w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";

const BankAccountForm = ({
  campaignId,
  account,
  onSuccess,
  onCancel,
}: BankAccountFormProps) => {
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BankAccountInput>({
    resolver: zodResolver(bankAccountSchema),
    defaultValues: {
      campaignId,
      displayName: account?.displayName ?? "",
      bankName: account?.bankName ?? "",
      accountName: account?.accountName ?? "",
      accountNumber: account?.accountNumber ?? "",
      currency: account?.currency ?? "NGN",
      country: account?.country ?? "Nigeria",
      instructions: account?.instructions ?? "",
    },
  });

  const onSubmit = (data: BankAccountInput) => {
    startTransition(async () => {
      const result = account
        ? await updateCampaignBankAccountAction(account.id, data)
        : await createCampaignBankAccountAction(data);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      onSuccess();
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <h3 className="font-semibold">
          {account ? "Edit bank account" : "Add bank account"}
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Enter the bank details fans will use for their contributions.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium">Display name</label>
          <input
            {...register("displayName")}
            placeholder="e.g. Main NGN Account"
            className={inputClassName}
          />
          {errors.displayName && (
            <p className="text-xs text-destructive">
              {errors.displayName.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Bank name</label>
          <input
            {...register("bankName")}
            placeholder="e.g. Access Bank"
            className={inputClassName}
          />
          {errors.bankName && (
            <p className="text-xs text-destructive">
              {errors.bankName.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Account name</label>
          <input
            {...register("accountName")}
            placeholder="Account holder name"
            className={inputClassName}
          />
          {errors.accountName && (
            <p className="text-xs text-destructive">
              {errors.accountName.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Account number</label>
          <input
            {...register("accountNumber")}
            placeholder="Account number"
            inputMode="numeric"
            className={inputClassName}
          />
          {errors.accountNumber && (
            <p className="text-xs text-destructive">
              {errors.accountNumber.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Currency</label>
          <input
            {...register("currency")}
            placeholder="NGN"
            className={inputClassName}
          />
          {errors.currency && (
            <p className="text-xs text-destructive">
              {errors.currency.message}
            </p>
          )}
        </div>

        <div className="space-y-2 sm:col-span-2">
          <label className="text-sm font-medium">Country</label>
          <input
            {...register("country")}
            placeholder="Nigeria"
            className={inputClassName}
          />
          {errors.country && (
            <p className="text-xs text-destructive">{errors.country.message}</p>
          )}
        </div>

        <div className="space-y-2 sm:col-span-2">
          <label className="text-sm font-medium">Payment instructions</label>
          <textarea
            {...register("instructions")}
            placeholder="Optional instructions for fans..."
            className={textareaClassName}
          />
          {errors.instructions && (
            <p className="text-xs text-destructive">
              {errors.instructions.message}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="inline-flex h-10 items-center gap-2 rounded-md border px-4 text-sm font-medium hover:bg-muted disabled:opacity-50"
        >
          <X className="size-4" />
          Cancel
        </button>

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          {account ? "Save changes" : "Add account"}
        </button>
      </div>
    </form>
  );
};

export default BankAccountForm;

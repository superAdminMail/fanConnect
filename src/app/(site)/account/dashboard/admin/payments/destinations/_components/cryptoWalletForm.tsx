"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save, X } from "lucide-react";
import { toast } from "sonner";
import { UploadButton } from "@/src/utils/uploadthing";

import {
  createCampaignCryptoWalletAction,
  updateCampaignCryptoWalletAction,
  registerCampaignCryptoQrCodeAction,
} from "@/src/actions/admin/payments/crypto-payment-destinations";
import {
  cryptoWalletSchema,
  type CryptoWalletInput,
} from "@/src/lib/zodValidations/crypto-payment-destination";

type CryptoWallet = {
  id: string;
  displayName: string;
  coinName: string;
  coinSymbol: string;
  network: string;
  walletAddress: string;
  instructions: string | null;
  qrCode: {
    id: string;
    name: string;
    url: string | null;
  } | null;
};

type CryptoWalletFormProps = {
  campaignId: string;
  wallet?: CryptoWallet;
  onSuccess: () => void;
  onCancel: () => void;
};

type QrCode = {
  assetId: string;
  url: string;
  name: string;
};

const inputClassName =
  "h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring";

const textareaClassName =
  "min-h-24 w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";

const CryptoWalletForm = ({
  campaignId,
  wallet,
  onSuccess,
  onCancel,
}: CryptoWalletFormProps) => {
  const [isPending, startTransition] = useTransition();
  const [isUploading, setIsUploading] = useState(false);

  const [qrCode, setQrCode] = useState<QrCode | null>(
    wallet?.qrCode?.url
      ? {
          assetId: wallet.qrCode.id,
          url: wallet.qrCode.url,
          name: wallet.qrCode.name,
        }
      : null,
  );

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CryptoWalletInput>({
    resolver: zodResolver(cryptoWalletSchema),
    defaultValues: {
      campaignId,
      displayName: wallet?.displayName ?? "",
      coinName: wallet?.coinName ?? "",
      coinSymbol: wallet?.coinSymbol ?? "",
      network: wallet?.network ?? "",
      walletAddress: wallet?.walletAddress ?? "",
      instructions: wallet?.instructions ?? "",
      qrCodeFileAssetId: wallet?.qrCode?.id ?? null,
    },
  });

  const handleQrUpload = async (
    files: Array<{
      key: string;
      url: string;
      name: string;
      size: number;
      type: string;
    }>,
  ) => {
    const file = files[0];

    if (!file) {
      toast.error("No QR image was uploaded.");
      return;
    }

    setIsUploading(true);

    try {
      const result = await registerCampaignCryptoQrCodeAction({
        key: file.key,
        url: file.url,
        name: file.name,
        size: file.size,
        type: file.type,
      });

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      const uploadedQrCode = {
        assetId: result.assetId,
        url: result.url,
        name: result.name,
      };

      setQrCode(uploadedQrCode);

      setValue("qrCodeFileAssetId", result.assetId, {
        shouldValidate: true,
        shouldDirty: true,
      });

      toast.success("QR code uploaded successfully.");
    } catch {
      toast.error("Unable to register the QR code.");
    } finally {
      setIsUploading(false);
    }
  };

  const removeQrCode = () => {
    setQrCode(null);

    setValue("qrCodeFileAssetId", null, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const onSubmit = (data: CryptoWalletInput) => {
    startTransition(async () => {
      const result = wallet
        ? await updateCampaignCryptoWalletAction(wallet.id, data)
        : await createCampaignCryptoWalletAction(data);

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
          {wallet ? "Edit cryptocurrency wallet" : "Add cryptocurrency wallet"}
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Enter the wallet details fans will use to make cryptocurrency
          contributions.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium">Display name</label>
          <input
            {...register("displayName")}
            placeholder="e.g. Main Bitcoin Wallet"
            className={inputClassName}
          />
          {errors.displayName && (
            <p className="text-xs text-destructive">
              {errors.displayName.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Coin name</label>
          <input
            {...register("coinName")}
            placeholder="e.g. Bitcoin"
            className={inputClassName}
          />
          {errors.coinName && (
            <p className="text-xs text-destructive">
              {errors.coinName.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Coin symbol</label>
          <input
            {...register("coinSymbol")}
            placeholder="e.g. BTC"
            className={inputClassName}
          />
          {errors.coinSymbol && (
            <p className="text-xs text-destructive">
              {errors.coinSymbol.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Network</label>
          <input
            {...register("network")}
            placeholder="e.g. Bitcoin Network"
            className={inputClassName}
          />
          {errors.network && (
            <p className="text-xs text-destructive">{errors.network.message}</p>
          )}
        </div>

        <div className="space-y-2 sm:col-span-2">
          <label className="text-sm font-medium">Wallet address</label>
          <textarea
            {...register("walletAddress")}
            rows={3}
            placeholder="Enter the cryptocurrency wallet address"
            className={textareaClassName}
          />
          {errors.walletAddress && (
            <p className="text-xs text-destructive">
              {errors.walletAddress.message}
            </p>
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

      <div className="space-y-3 rounded-lg border p-4">
        <div>
          <p className="text-sm font-medium">Wallet QR code</p>
          <p className="text-xs text-muted-foreground">
            Upload an image fans can scan to access this wallet address. This is
            optional.
          </p>
        </div>

        {qrCode ? (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <a
              href={qrCode.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex size-36 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-white p-2"
            >
              <img
                src={qrCode.url}
                alt={qrCode.name}
                className="size-full object-contain"
              />
            </a>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{qrCode.name}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                QR code uploaded successfully.
              </p>
              <button
                type="button"
                onClick={removeQrCode}
                disabled={isPending || isUploading}
                className="mt-3 inline-flex items-center gap-2 text-sm text-destructive disabled:opacity-50"
              >
                <X className="size-4" />
                Remove QR code
              </button>
            </div>
          </div>
        ) : (
          <div className="inline-flex items-center rounded-xl bg-slate-800 p-1.5 shadow-sm dark:bg-black">
            <UploadButton
              endpoint="photoManager"
              onClientUploadComplete={handleQrUpload}
              onUploadError={(error) => {
                toast.error(error.message || "QR code upload failed.");
              }}
            />
          </div>
        )}

        {isUploading && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Registering QR code...
          </div>
        )}
      </div>

      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={isPending || isUploading}
          className="inline-flex h-10 items-center gap-2 rounded-md border px-4 text-sm font-medium hover:bg-muted disabled:opacity-50"
        >
          <X className="size-4" />
          Cancel
        </button>

        <button
          type="submit"
          disabled={isPending || isUploading}
          className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          {wallet ? "Save changes" : "Add wallet"}
        </button>
      </div>
    </form>
  );
};

export default CryptoWalletForm;

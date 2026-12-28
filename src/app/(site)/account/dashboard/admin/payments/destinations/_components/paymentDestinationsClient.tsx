"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  Coins,
  Landmark,
  Pencil,
  Plus,
  Power,
  Trash2,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";

import BankAccountForm from "./bankAccountForm";

import type { getAdminPaymentDestinations } from "@/src/lib/services/fetch-admin-payment-destinations";

import {
  deleteCampaignBankAccountAction,
  toggleCampaignBankAccountAction,
} from "@/src/actions/admin/payments/bank-payment-destinations";

import {
  deleteCampaignCryptoWalletAction,
  toggleCampaignCryptoWalletAction,
} from "@/src/actions/admin/payments/crypto-payment-destinations";
import CryptoWalletForm from "./cryptoWalletForm";

type PaymentDestinations = Awaited<
  ReturnType<typeof getAdminPaymentDestinations>
>;

type Props = {
  initialData: PaymentDestinations;
};

const PaymentDestinationsClient = ({ initialData }: Props) => {
  const router = useRouter();

  const [selectedCampaignId, setSelectedCampaignId] = useState(
    initialData[0]?.id ?? "",
  );

  const [showBankForm, setShowBankForm] = useState(false);
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null);

  const [showCryptoForm, setShowCryptoForm] = useState(false);
  const [editingWalletId, setEditingWalletId] = useState<string | null>(null);

  const [isPending, startTransition] = useTransition();

  const selectedCampaign =
    initialData.find((item) => item.id === selectedCampaignId) ??
    initialData[0];

  const refresh = () => {
    setShowBankForm(false);
    setEditingAccountId(null);
    setShowCryptoForm(false);
    setEditingWalletId(null);
    router.refresh();
  };

  const handleToggleBankAccount = (accountId: string, campaignId: string) => {
    startTransition(async () => {
      const result = await toggleCampaignBankAccountAction(
        accountId,
        campaignId,
      );

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      router.refresh();
    });
  };

  const handleDeleteBankAccount = (accountId: string, campaignId: string) => {
    if (
      !window.confirm(
        "Delete this bank account? Accounts with payment history cannot be deleted.",
      )
    ) {
      return;
    }

    startTransition(async () => {
      const result = await deleteCampaignBankAccountAction(
        accountId,
        campaignId,
      );

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      router.refresh();
    });
  };

  const handleToggleCryptoWallet = (walletId: string, campaignId: string) => {
    startTransition(async () => {
      const result = await toggleCampaignCryptoWalletAction(
        walletId,
        campaignId,
      );

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      router.refresh();
    });
  };

  const handleDeleteCryptoWallet = (walletId: string, campaignId: string) => {
    if (
      !window.confirm(
        "Delete this cryptocurrency wallet? Wallets with payment history cannot be deleted.",
      )
    ) {
      return;
    }

    startTransition(async () => {
      const result = await deleteCampaignCryptoWalletAction(
        walletId,
        campaignId,
      );

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      router.refresh();
    });
  };

  if (!selectedCampaign) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Payment Destinations</h1>

        <div className="rounded-xl border border-dashed p-10 text-center">
          <Landmark className="mx-auto size-10 text-muted-foreground" />
          <h2 className="mt-4 font-semibold">No eligible campaigns</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Event campaigns with support contributions enabled will appear here.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Payment Destinations
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage bank accounts and cryptocurrency wallets for fan contributions.
        </p>
      </div>

      <div className="rounded-xl border bg-card p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 flex-1 space-y-2">
            <label htmlFor="campaign" className="text-sm font-medium">
              Event campaign
            </label>

            <select
              id="campaign"
              value={selectedCampaign.id}
              onChange={(event) => {
                setSelectedCampaignId(event.target.value);
                setShowBankForm(false);
                setEditingAccountId(null);
                setShowCryptoForm(false);
                setEditingWalletId(null);
              }}
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            >
              {initialData.map((campaign) => (
                <option key={campaign.id} value={campaign.id}>
                  {campaign.title}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-lg bg-muted/50 px-4 py-3">
            <p className="text-xs text-muted-foreground">
              Minimum contribution
            </p>
            <p className="mt-1 font-semibold">
              {selectedCampaign.support?.minimumContribution
                ? `${selectedCampaign.support.currency} ${Number(
                    selectedCampaign.support.minimumContribution,
                  ).toLocaleString()}`
                : "Not configured"}
            </p>
          </div>
        </div>

        <p className="mt-4 text-xs text-muted-foreground">
          Campaign status: {selectedCampaign.status}
        </p>
      </div>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">Bank accounts</h2>
            <p className="text-sm text-muted-foreground">
              Manage bank transfer destinations for this campaign.
            </p>
          </div>

          {!showBankForm && !editingAccountId && (
            <button
              type="button"
              onClick={() => {
                setShowBankForm(true);
                setShowCryptoForm(false);
                setEditingWalletId(null);
              }}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
            >
              <Plus className="size-4" />
              Add bank account
            </button>
          )}
        </div>

        {(showBankForm || editingAccountId) && (
          <div className="rounded-xl border bg-card p-5">
            <BankAccountForm
              campaignId={selectedCampaign.id}
              account={selectedCampaign.bankAccounts.find(
                (account) => account.id === editingAccountId,
              )}
              onSuccess={refresh}
              onCancel={() => {
                setShowBankForm(false);
                setEditingAccountId(null);
              }}
            />
          </div>
        )}

        {selectedCampaign.bankAccounts.length === 0 ? (
          <div className="rounded-xl border border-dashed p-8 text-center">
            <Landmark className="mx-auto size-8 text-muted-foreground" />
            <p className="mt-3 text-sm text-muted-foreground">
              No bank accounts have been added to this campaign.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {selectedCampaign.bankAccounts.map((account) => (
              <div
                key={account.id}
                className="space-y-4 rounded-xl border bg-card p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Landmark className="size-5" />
                    </div>

                    <div>
                      <h3 className="font-semibold">{account.bankName}</h3>
                      <p className="text-xs text-muted-foreground">
                        {account.country}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      account.isActive
                        ? "bg-green-500/10 text-green-600"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {account.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="space-y-3 rounded-lg bg-muted/40 p-4">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Account name
                    </p>
                    <p className="text-sm font-medium">{account.accountName}</p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">
                      Account number
                    </p>
                    <p className="font-mono text-sm font-semibold">
                      {account.accountNumber}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">Currency</p>
                    <p className="text-sm font-medium">{account.currency}</p>
                  </div>
                </div>

                {account.instructions && (
                  <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                    {account.instructions}
                  </p>
                )}

                <div className="flex flex-wrap gap-2 border-t pt-4">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => {
                      setShowBankForm(false);
                      setEditingAccountId(account.id);
                      setShowCryptoForm(false);
                      setEditingWalletId(null);
                    }}
                    className="inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm hover:bg-muted disabled:opacity-50"
                  >
                    <Pencil className="size-4" />
                    Edit
                  </button>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      handleToggleBankAccount(account.id, selectedCampaign.id)
                    }
                    className="inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm hover:bg-muted disabled:opacity-50"
                  >
                    <Power className="size-4" />
                    {account.isActive ? "Deactivate" : "Activate"}
                  </button>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      handleDeleteBankAccount(account.id, selectedCampaign.id)
                    }
                    className="inline-flex h-9 items-center gap-2 rounded-md border border-destructive/30 px-3 text-sm text-destructive hover:bg-destructive/5 disabled:opacity-50"
                  >
                    <Trash2 className="size-4" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">Cryptocurrency wallets</h2>
            <p className="text-sm text-muted-foreground">
              Manage wallet addresses, networks and QR codes for crypto
              contributions.
            </p>
          </div>

          {!showCryptoForm && !editingWalletId && (
            <button
              type="button"
              onClick={() => {
                setShowCryptoForm(true);
                setShowBankForm(false);
                setEditingAccountId(null);
              }}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
            >
              <Plus className="size-4" />
              Add crypto wallet
            </button>
          )}
        </div>

        {(showCryptoForm || editingWalletId) && (
          <div className="rounded-xl border bg-card p-5">
            <CryptoWalletForm
              campaignId={selectedCampaign.id}
              wallet={selectedCampaign.cryptoWallets.find(
                (wallet) => wallet.id === editingWalletId,
              )}
              onSuccess={refresh}
              onCancel={() => {
                setShowCryptoForm(false);
                setEditingWalletId(null);
              }}
            />
          </div>
        )}

        {selectedCampaign.cryptoWallets.length === 0 ? (
          <div className="rounded-xl border border-dashed p-8 text-center">
            <Wallet className="mx-auto size-8 text-muted-foreground" />
            <p className="mt-3 text-sm text-muted-foreground">
              No cryptocurrency wallets have been added to this campaign.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {selectedCampaign.cryptoWallets.map((wallet) => (
              <div
                key={wallet.id}
                className="space-y-4 rounded-xl border bg-card p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Coins className="size-5" />
                    </div>

                    <div>
                      <h3 className="font-semibold">{wallet.displayName}</h3>
                      <p className="text-xs text-muted-foreground">
                        {wallet.coinName} ({wallet.coinSymbol}) ·{" "}
                        {wallet.network}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      wallet.isActive
                        ? "bg-green-500/10 text-green-600"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {wallet.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">
                    Wallet address
                  </p>
                  <p className="break-all rounded-lg bg-muted/40 p-3 font-mono text-xs">
                    {wallet.walletAddress}
                  </p>
                </div>

                {wallet.instructions && (
                  <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                    {wallet.instructions}
                  </p>
                )}

                {wallet.qrCode?.url && (
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground">QR code</p>
                    <img
                      src={wallet.qrCode.url}
                      alt={`${wallet.displayName} QR code`}
                      className="size-36 rounded-lg border bg-white object-contain p-2"
                    />
                  </div>
                )}

                <div className="flex flex-wrap gap-2 border-t pt-4">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => {
                      setShowCryptoForm(false);
                      setEditingWalletId(wallet.id);
                      setShowBankForm(false);
                      setEditingAccountId(null);
                    }}
                    className="inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm hover:bg-muted disabled:opacity-50"
                  >
                    <Pencil className="size-4" />
                    Edit
                  </button>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      handleToggleCryptoWallet(wallet.id, selectedCampaign.id)
                    }
                    className="inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm hover:bg-muted disabled:opacity-50"
                  >
                    <Power className="size-4" />
                    {wallet.isActive ? "Deactivate" : "Activate"}
                  </button>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      handleDeleteCryptoWallet(wallet.id, selectedCampaign.id)
                    }
                    className="inline-flex h-9 items-center gap-2 rounded-md border border-destructive/30 px-3 text-sm text-destructive hover:bg-destructive/5 disabled:opacity-50"
                  >
                    <Trash2 className="size-4" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default PaymentDestinationsClient;

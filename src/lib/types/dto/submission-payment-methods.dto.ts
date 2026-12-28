export type SubmissionPaymentMethod = "BANK_TRANSFER" | "CRYPTO";

export type SubmissionPaymentDestinationDTO = {
  id: string;
  displayName: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  currency: string;
  country: string;
  instructions: string | null;
};

export type SubmissionCryptoWalletDTO = {
  id: string;
  displayName: string;
  coinName: string;
  coinSymbol: string;
  network: string;
  walletAddress: string;
  instructions: string | null;
  qrCodeFileAsset: {
    id: string;
    originalName: string;
    url: string | null;
  } | null;
};

export type SubmissionPaymentAssignmentDTO = {
  id: string;
  paymentMethod: SubmissionPaymentMethod;
  bankAccountId: string | null;
  cryptoWalletId: string | null;
  assignedAt: string;
  bankAccount: SubmissionPaymentDestinationDTO | null;
  cryptoWallet: SubmissionCryptoWalletDTO | null;
};

export type SubmissionPaymentMethodsDTO = {
  submission: {
    id: string;
    referenceCode: string;
    fanName: string;
    campaignId: string;
    campaignName: string;
    supportCurrency: string;
    suggestedAmount: string | null;
  };
  bankAccounts: SubmissionPaymentDestinationDTO[];
  cryptoWallets: SubmissionCryptoWalletDTO[];
  assignment: SubmissionPaymentAssignmentDTO | null;
};

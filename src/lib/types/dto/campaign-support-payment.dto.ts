export type CampaignSupportBankAccountDTO = {
  id: string;
  displayName: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  currency: string;
  country: string;
  routingNumber: string | null;
  accountType: string | null;
  swiftCode: string | null;
  iban: string | null;
  sortCode: string | null;
  bankCode: string | null;
  branchCode: string | null;
  branchName: string | null;
  bankAddress: string | null;
  beneficiaryAddress: string | null;
  intermediaryBankName: string | null;
  intermediaryBankSwiftCode: string | null;
  intermediaryBankAccountNumber: string | null;
  instructions: string | null;
};

export type CampaignSupportCryptoWalletDTO = {
  id: string;
  displayName: string;
  coinName: string;
  coinSymbol: string;
  network: string;
  walletAddress: string;
  qrCode: {
    url: string;
    name: string;
  } | null;
  instructions: string | null;
};

export type CampaignSupportOptionsDTO = {
  enabled: boolean;
  description: string | null;
  suggestedAmount: number | null;
  currency: string;
  bankAccounts: CampaignSupportBankAccountDTO[];
  cryptoWallets: CampaignSupportCryptoWalletDTO[];
};

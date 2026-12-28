import { z } from "zod";

export const cryptoWalletSchema = z.object({
  campaignId: z.string().trim().min(1, "Select an event campaign."),

  displayName: z
    .string()
    .trim()
    .min(1, "Wallet display name is required.")
    .max(100, "Wallet display name cannot exceed 100 characters."),

  coinName: z
    .string()
    .trim()
    .min(1, "Coin name is required.")
    .max(100, "Coin name cannot exceed 100 characters."),

  coinSymbol: z
    .string()
    .trim()
    .min(1, "Coin symbol is required.")
    .max(20, "Coin symbol cannot exceed 20 characters."),

  network: z
    .string()
    .trim()
    .min(1, "Network is required.")
    .max(100, "Network cannot exceed 100 characters."),

  walletAddress: z
    .string()
    .trim()
    .min(1, "Wallet address is required.")
    .max(500, "Wallet address cannot exceed 500 characters."),

  instructions: z
    .string()
    .trim()
    .max(1000, "Instructions cannot exceed 1,000 characters.")
    .optional()
    .or(z.literal("")),

  qrCodeFileAssetId: z.string().nullable().optional(),
});

export const cryptoQrUploadSchema = z.object({
  key: z.string().trim().min(1, "Uploaded file key is required."),
  url: z.string().url("A valid QR image URL is required."),
  name: z.string().trim().min(1, "QR image name is required."),
  size: z.number().positive("Invalid QR image size."),
  type: z.string().startsWith("image/", "QR code must be an image."),
});

export type CryptoQrUploadInput = z.infer<typeof cryptoQrUploadSchema>;
export type CryptoWalletInput = z.infer<typeof cryptoWalletSchema>;

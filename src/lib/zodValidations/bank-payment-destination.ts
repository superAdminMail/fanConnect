import { z } from "zod";

export const bankAccountSchema = z.object({
  campaignId: z.string().trim().min(1, "Select an event campaign."),

  displayName: z
    .string()
    .trim()
    .min(1, "Display name is required.")
    .max(100, "Display name cannot exceed 100 characters."),

  bankName: z
    .string()
    .trim()
    .min(1, "Bank name is required.")
    .max(100, "Bank name cannot exceed 100 characters."),

  accountName: z
    .string()
    .trim()
    .min(1, "Account name is required.")
    .max(150, "Account name cannot exceed 150 characters."),

  accountNumber: z
    .string()
    .trim()
    .min(1, "Account number is required.")
    .max(50, "Account number cannot exceed 50 characters."),

  currency: z
    .string()
    .trim()
    .min(1, "Currency is required.")
    .max(10, "Currency cannot exceed 10 characters."),

  country: z
    .string()
    .trim()
    .min(1, "Country is required.")
    .max(100, "Country cannot exceed 100 characters."),

  instructions: z
    .string()
    .trim()
    .max(1000, "Instructions cannot exceed 1,000 characters.")
    .optional()
    .or(z.literal("")),
});

export type BankAccountInput = z.infer<typeof bankAccountSchema>;

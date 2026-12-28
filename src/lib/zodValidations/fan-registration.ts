import { z } from "zod";

export const fanRegistrationSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(2, "First name must be at least 2 characters.")
      .max(100, "First name is too long."),

    lastName: z
      .string()
      .trim()
      .min(2, "Last name must be at least 2 characters.")
      .max(100, "Last name is too long."),

    email: z
      .union([
        z.string().trim().email("Enter a valid email address.").max(254),
        z.literal(""),
      ])
      .optional(),

    phone: z
      .union([
        z
          .string()
          .trim()
          .regex(/^\+?[0-9\s\-().]{7,20}$/, "Enter a valid phone number."),
        z.literal(""),
      ])
      .optional(),

    country: z
      .string()
      .trim()
      .min(2, "Country must be at least 2 characters.")
      .max(100, "Country is too long."),

    addressLine1: z
      .string()
      .trim()
      .max(255, "Address is too long.")
      .optional()
      .or(z.literal("")),

    addressLine2: z
      .string()
      .trim()
      .max(255, "Address is too long.")
      .optional()
      .or(z.literal("")),

    city: z
      .string()
      .trim()
      .max(100, "City is too long.")
      .optional()
      .or(z.literal("")),

    state: z
      .string()
      .trim()
      .max(100, "State or region is too long.")
      .optional()
      .or(z.literal("")),

    postalCode: z
      .string()
      .trim()
      .max(20, "Postal code is too long.")
      .optional()
      .or(z.literal("")),

    deliveryCountry: z
      .string()
      .trim()
      .max(100, "Delivery country is too long.")
      .optional()
      .or(z.literal("")),
  })
  .refine((data) => Boolean(data.email?.trim() || data.phone?.trim()), {
    message: "Provide at least an email address or phone number.",
    path: ["email"],
  });

export const createFanRegistrationSchema = (
  campaignType: "GIVEAWAY" | "EVENT",
) =>
  fanRegistrationSchema.superRefine((data, ctx) => {
    if (campaignType !== "GIVEAWAY") return;

    const requiredAddressFields = [
      ["addressLine1", data.addressLine1, "Delivery address is required."],
      ["city", data.city, "City is required."],
      ["state", data.state, "State or region is required."],
      [
        "deliveryCountry",
        data.deliveryCountry,
        "Delivery country is required.",
      ],
    ] as const;

    for (const [field, value, message] of requiredAddressFields) {
      if (!value?.trim()) {
        ctx.addIssue({
          code: "custom",
          message,
          path: [field],
        });
      }
    }

    if (data.addressLine1 && data.addressLine1.trim().length < 5) {
      ctx.addIssue({
        code: "custom",
        message: "Enter a valid delivery address.",
        path: ["addressLine1"],
      });
    }

    if (data.city && data.city.trim().length < 2) {
      ctx.addIssue({
        code: "custom",
        message: "City must be at least 2 characters.",
        path: ["city"],
      });
    }

    if (data.state && data.state.trim().length < 2) {
      ctx.addIssue({
        code: "custom",
        message: "State or region must be at least 2 characters.",
        path: ["state"],
      });
    }

    if (data.deliveryCountry && data.deliveryCountry.trim().length < 2) {
      ctx.addIssue({
        code: "custom",
        message: "Delivery country must be at least 2 characters.",
        path: ["deliveryCountry"],
      });
    }
  });

export type FanRegistrationInput = z.infer<typeof fanRegistrationSchema>;

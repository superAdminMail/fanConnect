"use server";

import { submitFanSupportPayment } from "@/src/lib/services/fan/fan-support-payment";
import {
  submitSupportReceiptSchema,
  type SubmitSupportReceiptInput,
} from "@/src/lib/zodValidations/submit-support-receipt";

export async function submitFanSupportReceiptAction(
  reference: { referenceCode: string },
  data: Omit<SubmitSupportReceiptInput, "referenceCode">,
): Promise<void> {
  const parsed = submitSupportReceiptSchema.safeParse({
    ...data,
    referenceCode: reference.referenceCode,
  });

  if (!parsed.success) {
    throw new Error(
      parsed.error.issues[0]?.message ?? "Invalid receipt submission.",
    );
  }

  const result = await submitFanSupportPayment(parsed.data);

  if (!result.success) {
    throw new Error(result.message);
  }
}

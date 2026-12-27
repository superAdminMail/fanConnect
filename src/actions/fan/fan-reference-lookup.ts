"use server";

import { findFanSubmissionByReference } from "@/src/lib/services/fan-reference-lookup";
import { fanReferenceSchema } from "@/src/lib/zodValidations/fan-reference";
import type { FanReferenceLookupState } from "@/src/lib/types/actions";

export async function lookupFanReferenceAction(
  _previousState: FanReferenceLookupState,
  formData: FormData,
): Promise<FanReferenceLookupState> {
  const validation = fanReferenceSchema.safeParse({
    referenceCode: formData.get("referenceCode"),
  });

  if (!validation.success) {
    return {
      status: "error",
      message:
        validation.error.issues[0]?.message ??
        "Enter a valid reference number.",
    };
  }

  try {
    const submission = await findFanSubmissionByReference(
      validation.data.referenceCode,
    );

    if (!submission) {
      return {
        status: "error",
        message:
          "We couldn't find a registration with that reference number. Please check it and try again.",
      };
    }

    return {
      status: "success",
      message: "Registration found.",
      referenceCode: submission.referenceCode,
    };
  } catch {
    return {
      status: "error",
      message: "We couldn't retrieve your registration. Please try again.",
    };
  }
}

"use server";

import { getSubmissionPaymentMethods } from "@/src/lib/services/fetch-submission-payment-methods";

export async function getSubmissionPaymentMethodsAction(submissionId: string) {
  return getSubmissionPaymentMethods(submissionId);
}

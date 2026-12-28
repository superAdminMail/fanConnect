"use server";

import prisma from "@/src/lib/prisma";
import { UTApi } from "uploadthing/server";

const utapi = new UTApi();

type DeleteFanReceiptResult = { success: true } | { error: string };

export async function deleteFanReceiptAction(
  fileAssetId: string,
): Promise<DeleteFanReceiptResult> {
  if (!fileAssetId.trim()) {
    return { error: "Missing receipt file." };
  }

  try {
    const fileAsset = await prisma.fileAsset.findFirst({
      where: {
        id: fileAssetId,
        provider: "UPLOADTHING",
        uploadedById: null,
        mimeType: {
          in: ["image/jpeg", "image/png", "application/pdf"],
        },
        size: {
          gt: 0,
          lte: 4 * 1024 * 1024,
        },
        supportPaymentProofs: {
          none: {},
        },
        instructionResponseAttachments: {
          none: {},
        },
      },
      select: {
        id: true,
        storageKey: true,
      },
    });

    if (!fileAsset) {
      return {
        error: "Receipt not found or is already in use.",
      };
    }

    await utapi.deleteFiles([fileAsset.storageKey]);

    await prisma.fileAsset.delete({
      where: {
        id: fileAsset.id,
      },
    });

    return { success: true };
  } catch {
    return {
      error: "Unable to remove the receipt. Please try again.",
    };
  }
}

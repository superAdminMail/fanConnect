"use server";

import prisma from "@/src/lib/prisma";
import { UserRole } from "@/src/generated/prisma/enums";
import { getCurrentUserWithRole } from "@/src/lib/auth/user-role";
import { UTApi } from "uploadthing/server";
import { revalidatePath } from "next/cache";

const utapi = new UTApi();

type FileActionResult = { success: true } | { error: string };

async function getAuthorizedAdmin() {
  return getCurrentUserWithRole([UserRole.ADMIN]);
}

async function isFileAssetInUse(
  fileAssetId: string,
  excludedCampaignImageId?: string,
) {
  const existingReference = await prisma.fileAsset.findFirst({
    where: {
      id: fileAssetId,
      OR: [
        { siteLogoConfiguration: { isNot: null } },
        { defaultOgImageConfigurations: { some: {} } },
        { campaignOgImages: { some: {} } },
        { campaignCoverImages: { some: {} } },
        { submissionFiles: { some: {} } },
        { submissionPrizeImages: { some: {} } },
        {
          campaignImages: {
            some: excludedCampaignImageId
              ? { id: { not: excludedCampaignImageId } }
              : {},
          },
        },
        { instructionAttachments: { some: {} } },
        { instructionResponseAttachments: { some: {} } },
      ],
    },
    select: { id: true },
  });

  return Boolean(existingReference);
}

export const deleteFileAction = async (
  keyToDelete: string,
): Promise<FileActionResult> => {
  const user = await getAuthorizedAdmin();

  if (!user) return { error: "Unauthorized access." };
  if (!keyToDelete.trim()) return { error: "Missing file key." };

  try {
    await utapi.deleteFiles([keyToDelete]);

    return { success: true };
  } catch {
    return { error: "Unable to delete the uploaded image." };
  }
};

export const deleteUploadedFileAction = async (
  fileKey: string,
): Promise<FileActionResult> => {
  const user = await getAuthorizedAdmin();

  if (!user) return { error: "Unauthorized access." };
  if (!fileKey.trim()) return { error: "Missing file key." };

  try {
    const fileAsset = await prisma.fileAsset.findFirst({
      where: {
        storageKey: fileKey,
        uploadedById: user.id,
      },
      select: {
        id: true,
        storageKey: true,
      },
    });

    if (!fileAsset) {
      return {
        error: "Image not found or you are not authorized to delete it.",
      };
    }

    if (await isFileAssetInUse(fileAsset.id)) {
      return {
        error: "This image is currently in use and cannot be deleted.",
      };
    }

    await utapi.deleteFiles([fileAsset.storageKey]);

    await prisma.fileAsset.delete({
      where: { id: fileAsset.id },
    });

    return { success: true };
  } catch {
    return { error: "Unable to delete the saved image." };
  }
};

export const deleteCampaignImageAction = async (
  campaignImageId: string,
): Promise<FileActionResult> => {
  const user = await getAuthorizedAdmin();

  if (!user) return { error: "Unauthorized access." };
  if (!campaignImageId.trim()) {
    return { error: "Missing campaign image ID." };
  }

  try {
    const campaignImage = await prisma.campaignImage.findUnique({
      where: { id: campaignImageId },
      select: {
        id: true,
        campaignId: true,
        fileAsset: {
          select: {
            id: true,
            storageKey: true,
            uploadedById: true,
          },
        },
      },
    });

    if (!campaignImage) {
      return { error: "Campaign image not found." };
    }

    const { fileAsset } = campaignImage;

    if (fileAsset.uploadedById !== user.id) {
      return { error: "You are not authorized to delete this image." };
    }

    const isReferencedElsewhere = await isFileAssetInUse(
      fileAsset.id,
      campaignImage.id,
    );

    if (isReferencedElsewhere) {
      await prisma.campaignImage.delete({
        where: { id: campaignImage.id },
      });
    } else {
      await utapi.deleteFiles([fileAsset.storageKey]);

      await prisma.$transaction([
        prisma.campaignImage.delete({
          where: { id: campaignImage.id },
        }),
        prisma.fileAsset.delete({
          where: { id: fileAsset.id },
        }),
      ]);
    }

    revalidatePath("/account/dashboard/admin/campaigns");

    return { success: true };
  } catch {
    return { error: "Unable to delete the campaign image." };
  }
};

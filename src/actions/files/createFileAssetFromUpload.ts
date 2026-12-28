"use server";

import prisma from "@/src/lib/prisma";
import { UserRole } from "@/src/generated/prisma/enums";
import { getCurrentUserWithRole } from "@/src/lib/auth/user-role";

type CreateUploadedFileAssetInput = {
  key: string;
  url: string;
  name: string;
  size: number;
  type: string;
};

type CreateUploadedFileAssetResult =
  | {
      success: true;
      asset: {
        id: string;
        key: string;
        url: string;
        name: string;
        size: number;
        type: string;
      };
    }
  | { error: string };

export async function createUploadedFileAssetAction(
  input: CreateUploadedFileAssetInput,
): Promise<CreateUploadedFileAssetResult> {
  const user = await getCurrentUserWithRole([UserRole.ADMIN]);

  if (!user) {
    return { error: "Unauthorized access." };
  }

  const key = input.key.trim();
  const url = input.url.trim();
  const name = input.name.trim();
  const type = input.type.trim();

  if (!key || !url || !name || !type) {
    return { error: "Incomplete image information." };
  }

  if (!Number.isInteger(input.size) || input.size <= 0) {
    return { error: "Invalid image size." };
  }

  if (!type.startsWith("image/")) {
    return { error: "Only image files are allowed." };
  }

  try {
    const parsedUrl = new URL(url);

    if (parsedUrl.protocol !== "https:") {
      return { error: "Invalid image URL." };
    }

    const asset = await prisma.fileAsset.create({
      data: {
        fileName: name,
        originalName: name,
        mimeType: type,
        size: input.size,
        storageKey: key,
        url,
        provider: "UPLOADTHING",
        uploadedById: user.id,
      },
      select: {
        id: true,
        storageKey: true,
        url: true,
        originalName: true,
        size: true,
        mimeType: true,
      },
    });

    return {
      success: true,
      asset: {
        id: asset.id,
        key: asset.storageKey,
        url: asset.url ?? url,
        name: asset.originalName,
        size: asset.size,
        type: asset.mimeType,
      },
    };
  } catch {
    return {
      error: "Unable to save the uploaded image. Please try again.",
    };
  }
}

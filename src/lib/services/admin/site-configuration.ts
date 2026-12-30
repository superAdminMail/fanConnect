import { UserRole } from "@/src/generated/prisma/enums";
import prisma from "@/src/lib/prisma";
import { getCurrentUserWithRole } from "@/src/lib/auth/user-role";
import {
  siteConfigurationSchema,
  type SiteConfigurationInput,
} from "../../zodValidations/site-configurations/site-configuration";
import {
  configurationId,
  emptyConfiguration,
  SiteConfigurationDTO,
} from "../../types/dto/site-configurations/site-configurations.dto";
import {
  assetSelect,
  findConfiguration,
  mapConfiguration,
} from "../../mappers/site-configurations/site-configurations.mappers";

type ServiceResult<T> =
  | { success: true; data: T }
  | { success: false; message: string };

export async function getSiteConfiguration(): Promise<
  ServiceResult<SiteConfigurationDTO>
> {
  const user = await getCurrentUserWithRole([UserRole.ADMIN]);

  if (!user) {
    return {
      success: false,
      message: "Unauthorized access.",
    };
  }

  try {
    const configuration = await findConfiguration();

    return {
      success: true,
      data: configuration
        ? mapConfiguration(configuration)
        : emptyConfiguration,
    };
  } catch {
    return {
      success: false,
      message: "Unable to load site configuration.",
    };
  }
}

export async function saveSiteConfiguration(
  input: SiteConfigurationInput,
): Promise<ServiceResult<SiteConfigurationDTO>> {
  const user = await getCurrentUserWithRole([UserRole.ADMIN]);

  if (!user) {
    return {
      success: false,
      message: "Unauthorized access.",
    };
  }

  const parsed = siteConfigurationSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid configuration.",
    };
  }

  const data = parsed.data;

  try {
    const assetIds = [
      data.siteLogoFileAssetId,
      data.siteLogoDarkBackgroundFileAssetId,
      data.defaultOgImageFileAssetId,
      data.heroDesktopImageFileAssetId,
      data.heroMobileImageFileAssetId,
    ].filter((id): id is string => Boolean(id));

    const uniqueAssetIds = [...new Set(assetIds)];

    if (uniqueAssetIds.length > 0) {
      const assets = await prisma.fileAsset.findMany({
        where: {
          id: { in: uniqueAssetIds },
          uploadedById: user.id,
          provider: "UPLOADTHING",
          mimeType: { startsWith: "image/" },
          size: {
            gt: 0,
            lte: 4 * 1024 * 1024,
          },
          url: { not: null },
        },
        select: {
          id: true,
        },
      });

      if (assets.length !== uniqueAssetIds.length) {
        return {
          success: false,
          message:
            "One or more selected images are invalid or were not uploaded by your account.",
        };
      }
    }

    const configuration = await prisma.siteConfiguration.upsert({
      where: { id: configurationId },
      create: {
        id: configurationId,
        ...data,
      },
      update: data,
      include: {
        siteLogoFileAsset: {
          select: assetSelect,
        },
        siteLogoDarkBackgroundFileAsset: {
          select: assetSelect,
        },
        defaultOgImageFileAsset: {
          select: assetSelect,
        },
        heroDesktopImageFileAsset: {
          select: assetSelect,
        },
        heroMobileImageFileAsset: {
          select: assetSelect,
        },
      },
    });

    console.log("Saved site configuration assets:", {
      siteLogoFileAssetId: configuration.siteLogoFileAssetId,
      siteLogoDarkBackgroundFileAssetId:
        configuration.siteLogoDarkBackgroundFileAssetId,
      defaultOgImageFileAssetId: configuration.defaultOgImageFileAssetId,
      heroDesktopImageFileAssetId: configuration.heroDesktopImageFileAssetId,
      heroMobileImageFileAssetId: configuration.heroMobileImageFileAssetId,
    });

    return {
      success: true,
      data: mapConfiguration(configuration),
    };
  } catch (error) {
    console.error("Failed to save site configuration:", error);

    return {
      success: false,
      message: "Unable to save site configuration. Please try again.",
    };
  }
}

import { UserRole } from "@/src/generated/prisma/enums";
import prisma from "@/src/lib/prisma";
import { getCurrentUserWithRole } from "@/src/lib/auth/user-role";
import {
  siteConfigurationSchema,
  type SiteConfigurationInput,
} from "../../zodValidations/site-configurations/site-configuration";

const configurationId = "default";

const assetSelect = {
  id: true,
  url: true,
  originalName: true,
  mimeType: true,
  size: true,
};

type ConfigurationAsset = {
  id: string;
  url: string | null;
  originalName: string;
  mimeType: string;
  size: number;
};

export type SiteConfigurationDTO = {
  id: string;
  siteName: string;
  supportEmail: string | null;
  supportPhone: string | null;
  siteDescription: string | null;
  siteLogoFileAssetId: string | null;
  siteLogoFileAsset: ConfigurationAsset | null;
  socialTitle: string | null;
  socialDescription: string | null;
  twitterHandle: string | null;
  twitterCard: string;
  seoTitle: string | null;
  seoDescription: string | null;
  locale: string;
  defaultOgImageFileAssetId: string | null;
  defaultOgImageFileAsset: ConfigurationAsset | null;
};

type ServiceResult<T> =
  | { success: true; data: T }
  | { success: false; message: string };

const emptyConfiguration: SiteConfigurationDTO = {
  id: configurationId,
  siteName: "",
  supportEmail: null,
  supportPhone: null,
  siteDescription: null,
  siteLogoFileAssetId: null,
  siteLogoFileAsset: null,
  socialTitle: null,
  socialDescription: null,
  twitterHandle: null,
  twitterCard: "summary_large_image",
  seoTitle: null,
  seoDescription: null,
  locale: "en_US",
  defaultOgImageFileAssetId: null,
  defaultOgImageFileAsset: null,
};

function mapConfiguration(
  configuration: NonNullable<Awaited<ReturnType<typeof findConfiguration>>>,
): SiteConfigurationDTO {
  return {
    id: configuration.id,
    siteName: configuration.siteName,
    supportEmail: configuration.supportEmail,
    supportPhone: configuration.supportPhone,
    siteDescription: configuration.siteDescription,
    siteLogoFileAssetId: configuration.siteLogoFileAssetId,
    siteLogoFileAsset: configuration.siteLogoFileAsset,
    socialTitle: configuration.socialTitle,
    socialDescription: configuration.socialDescription,
    twitterHandle: configuration.twitterHandle,
    twitterCard: configuration.twitterCard ?? "summary_large_image",
    seoTitle: configuration.seoTitle,
    seoDescription: configuration.seoDescription,
    locale: configuration.locale ?? "en_US",
    defaultOgImageFileAssetId: configuration.defaultOgImageFileAssetId,
    defaultOgImageFileAsset: configuration.defaultOgImageFileAsset,
  };
}

function findConfiguration() {
  return prisma.siteConfiguration.findUnique({
    where: { id: configurationId },
    include: {
      siteLogoFileAsset: {
        select: assetSelect,
      },
      defaultOgImageFileAsset: {
        select: assetSelect,
      },
    },
  });
}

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
      data.defaultOgImageFileAssetId,
    ].filter((id): id is string => Boolean(id));

    if (assetIds.length > 0) {
      const assets = await prisma.fileAsset.findMany({
        where: {
          id: { in: [...new Set(assetIds)] },
          uploadedById: user.id,
          provider: "UPLOADTHING",
          mimeType: { startsWith: "image/" },
          size: { gt: 0, lte: 4 * 1024 * 1024 },
          url: { not: null },
        },
        select: { id: true },
      });

      if (assets.length !== new Set(assetIds).size) {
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
        defaultOgImageFileAsset: {
          select: assetSelect,
        },
      },
    });

    return {
      success: true,
      data: mapConfiguration(configuration),
    };
  } catch {
    return {
      success: false,
      message: "Unable to save site configuration. Please try again.",
    };
  }
}

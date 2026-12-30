import prisma from "../../prisma";
import {
  configurationId,
  SiteConfigurationDTO,
} from "../../types/dto/site-configurations/site-configurations.dto";

export const assetSelect = {
  id: true,
  url: true,
  originalName: true,
  mimeType: true,
  size: true,
};

export function mapConfiguration(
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

    siteLogoDarkBackgroundFileAssetId:
      configuration.siteLogoDarkBackgroundFileAssetId,
    siteLogoDarkBackgroundFileAsset:
      configuration.siteLogoDarkBackgroundFileAsset,

    socialTitle: configuration.socialTitle,
    socialDescription: configuration.socialDescription,
    twitterHandle: configuration.twitterHandle,
    twitterCard: configuration.twitterCard ?? "summary_large_image",

    seoTitle: configuration.seoTitle,
    seoDescription: configuration.seoDescription,
    locale: configuration.locale ?? "en_US",

    defaultOgImageFileAssetId: configuration.defaultOgImageFileAssetId,
    defaultOgImageFileAsset: configuration.defaultOgImageFileAsset,

    heroEnabled: configuration.heroEnabled,
    heroEyebrow: configuration.heroEyebrow,
    heroTitle: configuration.heroTitle,
    heroDescription: configuration.heroDescription,

    heroDesktopImageFileAssetId: configuration.heroDesktopImageFileAssetId,
    heroDesktopImageFileAsset: configuration.heroDesktopImageFileAsset,

    heroMobileImageFileAssetId: configuration.heroMobileImageFileAssetId,
    heroMobileImageFileAsset: configuration.heroMobileImageFileAsset,

    heroPrimaryButtonText: configuration.heroPrimaryButtonText,
    heroPrimaryButtonLink: configuration.heroPrimaryButtonLink,
    heroSecondaryButtonText: configuration.heroSecondaryButtonText,
    heroSecondaryButtonLink: configuration.heroSecondaryButtonLink,

    heroOverlayOpacity: configuration.heroOverlayOpacity,
    heroTextAlignment: configuration.heroTextAlignment,
  };
}

export function findConfiguration() {
  return prisma.siteConfiguration.findUnique({
    where: { id: configurationId },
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
}

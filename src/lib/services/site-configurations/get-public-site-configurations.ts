import { cache } from "react";
import prisma from "@/src/lib/prisma";
import {
  PublicConfigurationImage,
  PublicSiteConfigurationsDTO,
} from "../../types/dto/site-configurations/site-configurations.dto";

const defaultConfigurations: PublicSiteConfigurationsDTO = {
  siteName: "",
  supportEmail: null,
  supportPhone: null,
  siteDescription: null,
  siteLogo: null,
  siteLogoDarkBackground: null,
  socialTitle: null,
  socialDescription: null,
  twitterHandle: null,
  twitterCard: "summary_large_image",
  seoTitle: null,
  seoDescription: null,
  locale: "en_US",
  defaultOgImage: null,
  hero: {
    enabled: true,
    eyebrow: null,
    title: null,
    description: null,
    desktopImage: null,
    mobileImage: null,
    primaryButtonText: null,
    primaryButtonLink: null,
    secondaryButtonText: null,
    secondaryButtonLink: null,
    overlayOpacity: 45,
    textAlignment: "LEFT",
  },
};

function mapImage(
  asset: { url: string | null; originalName: string } | null,
): PublicConfigurationImage {
  return asset?.url
    ? {
        url: asset.url,
        name: asset.originalName,
      }
    : null;
}

export const getPublicSiteConfigurations = cache(
  async (): Promise<PublicSiteConfigurationsDTO> => {
    try {
      const configuration = await prisma.siteConfiguration.findUnique({
        where: {
          id: "default",
        },
        select: {
          siteName: true,
          supportEmail: true,
          supportPhone: true,
          siteDescription: true,
          socialTitle: true,
          socialDescription: true,
          twitterHandle: true,
          twitterCard: true,
          seoTitle: true,
          seoDescription: true,
          locale: true,

          siteLogoFileAsset: {
            select: {
              url: true,
              originalName: true,
            },
          },

          siteLogoDarkBackgroundFileAsset: {
            select: {
              url: true,
              originalName: true,
            },
          },

          defaultOgImageFileAsset: {
            select: {
              url: true,
              originalName: true,
            },
          },

          heroEnabled: true,
          heroEyebrow: true,
          heroTitle: true,
          heroDescription: true,

          heroDesktopImageFileAsset: {
            select: {
              url: true,
              originalName: true,
            },
          },

          heroMobileImageFileAsset: {
            select: {
              url: true,
              originalName: true,
            },
          },

          heroPrimaryButtonText: true,
          heroPrimaryButtonLink: true,
          heroSecondaryButtonText: true,
          heroSecondaryButtonLink: true,
          heroOverlayOpacity: true,
          heroTextAlignment: true,
        },
      });

      if (!configuration) {
        return defaultConfigurations;
      }

      return {
        siteName: configuration.siteName || defaultConfigurations.siteName,
        supportEmail: configuration.supportEmail,
        supportPhone: configuration.supportPhone,
        siteDescription: configuration.siteDescription,

        siteLogo: mapImage(configuration.siteLogoFileAsset),
        siteLogoDarkBackground: mapImage(
          configuration.siteLogoDarkBackgroundFileAsset,
        ),

        socialTitle: configuration.socialTitle,
        socialDescription: configuration.socialDescription,
        twitterHandle: configuration.twitterHandle,
        twitterCard:
          configuration.twitterCard ?? defaultConfigurations.twitterCard,

        seoTitle: configuration.seoTitle,
        seoDescription: configuration.seoDescription,
        locale: configuration.locale ?? defaultConfigurations.locale,

        defaultOgImage: mapImage(configuration.defaultOgImageFileAsset),

        hero: {
          enabled: configuration.heroEnabled,
          eyebrow: configuration.heroEyebrow,
          title: configuration.heroTitle,
          description: configuration.heroDescription,

          desktopImage: mapImage(configuration.heroDesktopImageFileAsset),
          mobileImage: mapImage(configuration.heroMobileImageFileAsset),

          primaryButtonText: configuration.heroPrimaryButtonText,
          primaryButtonLink: configuration.heroPrimaryButtonLink,
          secondaryButtonText: configuration.heroSecondaryButtonText,
          secondaryButtonLink: configuration.heroSecondaryButtonLink,

          overlayOpacity: configuration.heroOverlayOpacity,
          textAlignment: configuration.heroTextAlignment,
        },
      };
    } catch (error) {
      console.error("Failed to fetch public site configurations:", error);
      return defaultConfigurations;
    }
  },
);

import prisma from "@/src/lib/prisma";

export type PublicSiteConfigurationsDTO = {
  siteName: string;
  supportEmail: string | null;
  supportPhone: string | null;
  siteDescription: string | null;
  siteLogo: {
    url: string;
    name: string;
  } | null;
  socialTitle: string | null;
  socialDescription: string | null;
  twitterHandle: string | null;
  twitterCard: string;
  seoTitle: string | null;
  seoDescription: string | null;
  locale: string;
  defaultOgImage: {
    url: string;
    name: string;
  } | null;
};

const defaultConfigurations: PublicSiteConfigurationsDTO = {
  siteName: "FanConnect",
  supportEmail: null,
  supportPhone: null,
  siteDescription: null,
  siteLogo: null,
  socialTitle: null,
  socialDescription: null,
  twitterHandle: null,
  twitterCard: "summary_large_image",
  seoTitle: null,
  seoDescription: null,
  locale: "en_US",
  defaultOgImage: null,
};

export async function getPublicSiteConfigurations(): Promise<PublicSiteConfigurationsDTO> {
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
        defaultOgImageFileAsset: {
          select: {
            url: true,
            originalName: true,
          },
        },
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
      siteLogo: configuration.siteLogoFileAsset?.url
        ? {
            url: configuration.siteLogoFileAsset.url,
            name: configuration.siteLogoFileAsset.originalName,
          }
        : null,
      socialTitle: configuration.socialTitle,
      socialDescription: configuration.socialDescription,
      twitterHandle: configuration.twitterHandle,
      twitterCard:
        configuration.twitterCard ?? defaultConfigurations.twitterCard,
      seoTitle: configuration.seoTitle,
      seoDescription: configuration.seoDescription,
      locale: configuration.locale ?? defaultConfigurations.locale,
      defaultOgImage: configuration.defaultOgImageFileAsset?.url
        ? {
            url: configuration.defaultOgImageFileAsset.url,
            name: configuration.defaultOgImageFileAsset.originalName,
          }
        : null,
    };
  } catch (error) {
    console.error("Failed to fetch public site configurations:", error);
    return defaultConfigurations;
  }
}

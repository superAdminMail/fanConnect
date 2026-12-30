export const configurationId = "default";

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

  siteLogoDarkBackgroundFileAssetId: string | null;
  siteLogoDarkBackgroundFileAsset: ConfigurationAsset | null;

  socialTitle: string | null;
  socialDescription: string | null;
  twitterHandle: string | null;
  twitterCard: string;

  seoTitle: string | null;
  seoDescription: string | null;
  locale: string;

  defaultOgImageFileAssetId: string | null;
  defaultOgImageFileAsset: ConfigurationAsset | null;

  heroEnabled: boolean;
  heroEyebrow: string | null;
  heroTitle: string | null;
  heroDescription: string | null;

  heroDesktopImageFileAssetId: string | null;
  heroDesktopImageFileAsset: ConfigurationAsset | null;

  heroMobileImageFileAssetId: string | null;
  heroMobileImageFileAsset: ConfigurationAsset | null;

  heroPrimaryButtonText: string | null;
  heroPrimaryButtonLink: string | null;
  heroSecondaryButtonText: string | null;
  heroSecondaryButtonLink: string | null;

  heroOverlayOpacity: number;
  heroTextAlignment: "LEFT" | "CENTER" | "RIGHT";
};

export const emptyConfiguration: SiteConfigurationDTO = {
  id: configurationId,
  siteName: "",
  supportEmail: null,
  supportPhone: null,
  siteDescription: null,

  siteLogoFileAssetId: null,
  siteLogoFileAsset: null,

  siteLogoDarkBackgroundFileAssetId: null,
  siteLogoDarkBackgroundFileAsset: null,

  socialTitle: null,
  socialDescription: null,
  twitterHandle: null,
  twitterCard: "summary_large_image",

  seoTitle: null,
  seoDescription: null,
  locale: "en_US",

  defaultOgImageFileAssetId: null,
  defaultOgImageFileAsset: null,

  heroEnabled: true,
  heroEyebrow: null,
  heroTitle: null,
  heroDescription: null,

  heroDesktopImageFileAssetId: null,
  heroDesktopImageFileAsset: null,

  heroMobileImageFileAssetId: null,
  heroMobileImageFileAsset: null,

  heroPrimaryButtonText: null,
  heroPrimaryButtonLink: null,
  heroSecondaryButtonText: null,
  heroSecondaryButtonLink: null,

  heroOverlayOpacity: 45,
  heroTextAlignment: "LEFT",
};

export type PublicConfigurationImage = {
  url: string;
  name: string;
} | null;

export type PublicSiteConfigurationsDTO = {
  siteName: string;
  supportEmail: string | null;
  supportPhone: string | null;
  siteDescription: string | null;

  siteLogo: PublicConfigurationImage;
  siteLogoDarkBackground: PublicConfigurationImage;

  socialTitle: string | null;
  socialDescription: string | null;
  twitterHandle: string | null;
  twitterCard: string;

  seoTitle: string | null;
  seoDescription: string | null;
  locale: string;

  defaultOgImage: PublicConfigurationImage;

  hero: {
    enabled: boolean;
    eyebrow: string | null;
    title: string | null;
    description: string | null;
    desktopImage: PublicConfigurationImage;
    mobileImage: PublicConfigurationImage;
    primaryButtonText: string | null;
    primaryButtonLink: string | null;
    secondaryButtonText: string | null;
    secondaryButtonLink: string | null;
    overlayOpacity: number;
    textAlignment: "LEFT" | "CENTER" | "RIGHT";
  };
};

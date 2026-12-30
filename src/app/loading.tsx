import { getPublicSiteConfigurations } from "@/src/lib/services/site-configurations/get-public-site-configurations";
import AppSplashScreen from "../components/layout/AppSplashScreen";

export default async function Loading() {
  const siteConfig = await getPublicSiteConfigurations();

  return (
    <AppSplashScreen
      siteName={siteConfig.siteName}
      logoUrl={
        siteConfig.siteLogoDarkBackground?.url ??
        siteConfig.siteLogo?.url ??
        null
      }
    />
  );
}

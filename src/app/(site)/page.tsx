import HeroSection from "@/src/components/public/home/HeroSection";
import TourSection from "@/src/components/public/home/TourSection";
import { getPublicSiteConfigurations } from "@/src/lib/services/site-configurations/get-public-site-configurations";

export default async function HomePage() {
  const configuration = await getPublicSiteConfigurations();

  return (
    <div className="public-theme min-h-screen">
      <HeroSection hero={configuration.hero} />
      <TourSection id="tour" />
    </div>
  );
}

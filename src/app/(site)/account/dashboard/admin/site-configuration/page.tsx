import SiteConfigurationForm from "@/src/components/admin/site-configurations/SiteConfigurationForm";
import { getSiteConfiguration } from "@/src/lib/services/admin/site-configuration";

export default async function SiteConfigurationPage() {
  const result = await getSiteConfiguration();

  if (!result.success) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        {result.message}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Site Configuration
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your platform branding, contact details, social sharing and
          search engine settings.
        </p>
      </div>

      <SiteConfigurationForm configuration={result.data} />
    </div>
  );
}

import { LoaderCircle } from "lucide-react";

type AppSplashScreenProps = {
  message?: string;
  siteName: string;
  logoUrl: string | null;
};

export default function AppSplashScreen({
  message = "loading...",
}: AppSplashScreenProps) {
  return (
    <main className="fixed inset-0 z-[9999] flex min-h-screen items-center justify-center bg-[#E8E3D7] px-4">
      <div className="flex flex-col items-center gap-4">
        <LoaderCircle className="size-9 animate-spin text-[#1D2D50]" />

        <p className="text-sm font-medium text-[#706B60]">{message}</p>
      </div>
    </main>
  );
}

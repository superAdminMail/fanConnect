import Image from "next/image";

type AppSplashScreenProps = {
  message?: string;
  siteName: string;
  logoUrl: string | null;
};

export default function AppSplashScreen({
  message = "Getting everything ready for you...",
  siteName,
  logoUrl,
}: AppSplashScreenProps) {
  return (
    <main className="fixed inset-0 z-[9999] flex min-h-screen items-center justify-center overflow-hidden bg-[#09090f] px-6 text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-violet-600/10 blur-[120px]" />
        <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-fuchsia-600/10 blur-[120px]" />
      </div>

      <div className="relative flex w-full max-w-sm flex-col items-center text-center">
        <div className="relative mb-8 flex h-24 w-24 items-center justify-center">
          <div className="absolute inset-0 animate-ping rounded-[30px] bg-violet-500/10 [animation-duration:2.5s]" />

          {logoUrl ? (
            <div className="relative flex h-20 w-20 animate-pulse items-center justify-center overflow-hidden rounded-[26px] border border-white/10 bg-white/5 p-2 shadow-[0_12px_50px_rgba(139,92,246,0.2)]">
              <Image
                src={logoUrl}
                alt={`${siteName} logo`}
                width={160}
                height={160}
                priority
                className="h-full w-full object-contain"
              />
            </div>
          ) : (
            <div className="relative flex h-20 w-20 animate-pulse items-center justify-center rounded-[26px] border border-violet-400/20 bg-gradient-to-br from-violet-600 to-fuchsia-600 text-3xl font-bold shadow-[0_12px_50px_rgba(139,92,246,0.3)]">
              {siteName.charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        <h1 className="text-3xl font-bold tracking-tight">{siteName}</h1>

        <p className="mt-3 text-sm leading-6 text-zinc-400">
          Bringing fans closer to the moments that matter.
        </p>

        <div className="mt-12 flex flex-col items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400 [animation-delay:-0.3s]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400 [animation-delay:-0.15s]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400" />
          </div>

          <p className="text-xs font-medium tracking-wide text-zinc-500">
            {message}
          </p>
        </div>

        <p className="absolute top-[calc(100%+100px)] whitespace-nowrap text-[10px] tracking-[0.2em] text-zinc-700">
          CONNECT · ENGAGE · CELEBRATE
        </p>
      </div>
    </main>
  );
}

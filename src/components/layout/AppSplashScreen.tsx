type AppSplashScreenProps = {
  message?: string;
};

export default function AppSplashScreen({
  message = "Getting everything ready for you...",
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

          <div className="relative flex h-20 w-20 animate-pulse items-center justify-center rounded-[26px] border border-violet-400/20 bg-gradient-to-br from-violet-600 to-fuchsia-600 shadow-[0_12px_50px_rgba(139,92,246,0.3)]">
            <svg
              viewBox="0 0 48 48"
              fill="none"
              className="h-11 w-11"
              aria-hidden="true"
            >
              <path
                d="M9 13.5C9 11.57 10.57 10 12.5 10h23c1.93 0 3.5 1.57 3.5 3.5v5.1a5.4 5.4 0 0 0 0 10.8v5.1c0 1.93-1.57 3.5-3.5 3.5h-23A3.5 3.5 0 0 1 9 34.5v-5.1a5.4 5.4 0 0 0 0-10.8v-5.1Z"
                fill="white"
              />
              <path
                d="M24 15v18"
                stroke="#9333EA"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="2 4"
              />
              <path
                d="m17.5 23 4.5-4 4.5 4M17.5 29l4.5-4 4.5 4"
                stroke="#9333EA"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        <h1 className="text-3xl font-bold tracking-tight">
          Fan<span className="text-violet-400">Connect</span>
        </h1>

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

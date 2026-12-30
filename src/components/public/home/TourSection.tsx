type TourSectionProps = {
  id?: string;
};

const TourSection = ({ id }: TourSectionProps) => {
  return (
    <section
      id={id}
      className="scroll-mt-20 public-theme px-5 py-20 sm:px-8 sm:py-18"
    >
      <div className="mx-auto max-w-7xl">
        <h2 className="mb-12 text-center text-6xl font-bold tracking-tight text-[#1D2D50] sm:mb-16 sm:text-8xl">
          tour
        </h2>

        <div className="mx-auto max-w-7xl">
          <p className="text-center text-2xl font-medium text-[#706B60] sm:text-3xl">
            There are no upcoming events.
          </p>

          <div className="relative mt-10 hidden overflow-hidden border border-[#C8C0B0] bg-[#F5F2EB] px-6 py-16 text-center sm:px-12 sm:py-20">
            <div className="mx-auto mb-7 flex h-16 w-16 items-center justify-center rounded-full border border-[#C8C0B0] bg-[#E8E3D7]">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-7 w-7 text-[#706B60]"
              >
                <path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z" />
                <circle cx="12" cy="9" r="2.5" />
              </svg>
            </div>

            <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-[#817968]">
              Stay tuned
            </p>

            <h3 className="text-2xl font-bold tracking-tight text-[#25251F] sm:text-3xl">
              No upcoming events
            </h3>

            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-[#706B60] sm:text-base">
              There are no upcoming tour dates at the moment. New experiences
              may be announced soon, so check back for updates.
            </p>

            <div className="mx-auto mt-9 h-px w-16 bg-[#C8C0B0]" />

            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#817968]">
              More dates coming soon
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TourSection;

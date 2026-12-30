import { CheckCircle2, Clock3, Package } from "lucide-react";

import { formatDate, readableStatus, StatusBadge } from "./tracking-shared";

type RegistrationStageProgress = {
  status: string;
  adminNotes: string | null;
  completedAt: string | null;
  stage: {
    position: number;
    title: string;
    description: string | null;
  };
};

type RegistrationStatusHistory = {
  createdAt: string;
  newStatus: string;
  note: string | null;
};

type RegistrationProgressSectionProps = {
  stageProgress: RegistrationStageProgress[];
  statusHistory: RegistrationStatusHistory[];
};

export default function RegistrationProgressSection({
  stageProgress,
  statusHistory,
}: RegistrationProgressSectionProps) {
  return (
    <section className="public-card mt-6 rounded-2xl border border-[#DCD5C6] p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#1D2D50] text-white">
          <Package className="size-5" />
        </div>

        <div>
          <h2 className="public-heading font-bold">Registration progress</h2>
          <p className="public-description mt-1 text-xs">
            Follow the progress of your registration.
          </p>
        </div>
      </div>

      {stageProgress.length > 0 ? (
        <div className="mt-8 space-y-6">
          {stageProgress.map((stage, index) => {
            const completed = stage.status === "COMPLETED";
            const active = ["IN_PROGRESS", "PROCESSING"].includes(stage.status);

            return (
              <div
                key={`${stage.stage.position}-${index}`}
                className="flex gap-4"
              >
                <div className="flex flex-col items-center">
                  <div
                    className={`flex size-10 shrink-0 items-center justify-center rounded-full ${
                      completed
                        ? "bg-emerald-100 text-emerald-700"
                        : active
                          ? "bg-[#1D2D50] text-white ring-4 ring-[#1D2D50]/10"
                          : "border border-[#DCD5C6] bg-[#F5F2EB] text-[#817968]"
                    }`}
                  >
                    {completed ? (
                      <CheckCircle2 className="size-5" />
                    ) : (
                      <Clock3 className="size-5" />
                    )}
                  </div>

                  {index !== stageProgress.length - 1 && (
                    <div
                      className={`mt-2 min-h-8 w-px flex-1 ${
                        completed ? "bg-emerald-200" : "bg-[#DCD5C6]"
                      }`}
                    />
                  )}
                </div>

                <div
                  className={`min-w-0 flex-1 rounded-xl border p-4 ${
                    completed
                      ? "border-emerald-100 bg-emerald-50/50"
                      : active
                        ? "border-[#C8C0B0] bg-[#F5F2EB]"
                        : "border-[#E8E3D7] bg-white"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#1D2D50]">
                      {stage.stage.title}
                    </h3>

                    <StatusBadge status={stage.status} />
                  </div>

                  {stage.stage.description && (
                    <p className="public-description mt-2 text-sm leading-6">
                      {stage.stage.description}
                    </p>
                  )}

                  {stage.adminNotes && (
                    <div className="mt-3 rounded-lg border-l-[3px] border-[#1D2D50] bg-white/80 p-3">
                      <p className="public-description text-xs leading-5">
                        {stage.adminNotes}
                      </p>
                    </div>
                  )}

                  {stage.completedAt && (
                    <p className="public-muted-secondary mt-3 text-xs">
                      Completed {formatDate(stage.completedAt)}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-6 rounded-xl border border-dashed border-[#C8C0B0] bg-[#F5F2EB] p-5 text-sm leading-6 text-[#706B60]">
          Your registration has been received. Progress updates will appear here
          as the team reviews and processes your registration.
        </div>
      )}

      {statusHistory.length > 0 && (
        <div className="mt-8 border-t border-[#DCD5C6] pt-7">
          <h3 className="public-heading text-sm font-semibold">
            Registration updates
          </h3>

          <div className="mt-5 space-y-5">
            {statusHistory.map((history, index) => (
              <div key={`${history.createdAt}-${index}`} className="flex gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#E8E3D7] text-[#1D2D50]">
                  <CheckCircle2 className="size-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#25251F]">
                    {readableStatus(history.newStatus)}
                  </p>

                  {history.note && (
                    <p className="public-description mt-1 text-sm leading-6">
                      {history.note}
                    </p>
                  )}

                  <p className="public-muted-secondary mt-2 text-xs">
                    {formatDate(history.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

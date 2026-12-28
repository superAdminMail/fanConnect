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
    <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
          <Package className="size-5" />
        </div>

        <div>
          <h2 className="font-bold">Registration progress</h2>
          <p className="mt-1 text-xs text-gray-500">
            Follow the progress of your registration.
          </p>
        </div>
      </div>

      {stageProgress.length > 0 ? (
        <div className="mt-7 space-y-6">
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
                    className={`flex size-9 shrink-0 items-center justify-center rounded-full ${
                      completed
                        ? "bg-emerald-100 text-emerald-600"
                        : active
                          ? "bg-violet-100 text-violet-600"
                          : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    {completed ? (
                      <CheckCircle2 className="size-5" />
                    ) : (
                      <Clock3 className="size-5" />
                    )}
                  </div>

                  {index !== stageProgress.length - 1 && (
                    <div className="mt-2 min-h-8 w-px flex-1 bg-gray-200" />
                  )}
                </div>

                <div className="min-w-0 flex-1 pb-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold">
                      {stage.stage.title}
                    </h3>

                    <StatusBadge status={stage.status} />
                  </div>

                  {stage.stage.description && (
                    <p className="mt-1 text-sm leading-6 text-gray-500">
                      {stage.stage.description}
                    </p>
                  )}

                  {stage.adminNotes && (
                    <p className="mt-2 rounded-lg bg-gray-50 p-3 text-xs leading-5 text-gray-600">
                      {stage.adminNotes}
                    </p>
                  )}

                  {stage.completedAt && (
                    <p className="mt-2 text-xs text-gray-400">
                      Completed {formatDate(stage.completedAt)}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-6 rounded-xl bg-gray-50 p-4 text-sm leading-6 text-gray-500">
          Your registration has been received. Progress updates will appear here
          as the team reviews and processes your registration.
        </div>
      )}

      {statusHistory.length > 0 && (
        <div className="mt-8 border-t border-gray-100 pt-6">
          <h3 className="text-sm font-semibold">Registration updates</h3>

          <div className="mt-4 space-y-4">
            {statusHistory.map((history, index) => (
              <div key={`${history.createdAt}-${index}`} className="flex gap-3">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-violet-500" />

                <div>
                  <p className="text-sm font-medium">
                    {readableStatus(history.newStatus)}
                  </p>

                  {history.note && (
                    <p className="mt-1 text-sm leading-6 text-gray-500">
                      {history.note}
                    </p>
                  )}

                  <p className="mt-1 text-xs text-gray-400">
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

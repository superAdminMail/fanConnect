"use client";

import Link from "next/link";
import { ArrowLeft, Copy } from "lucide-react";
import { toast } from "sonner";

import { StatusBadge } from "./tracking-shared";

type TrackingHeaderProps = {
  firstName: string;
  referenceCode: string;
  status: string;
  isGiveaway: boolean;
};

export default function TrackingHeader({
  firstName,
  referenceCode,
  status,
  isGiveaway,
}: TrackingHeaderProps) {
  async function copyReference() {
    try {
      await navigator.clipboard.writeText(referenceCode);
      toast.success("Reference number copied.");
    } catch {
      toast.error("Unable to copy reference number.");
    }
  }

  return (
    <section className="public-card overflow-hidden rounded-2xl shadow-sm">
      <div className="border-b border-[#DCD5C6] p-6 sm:p-8">
        <Link
          href="/"
          className="public-muted-secondary mb-8 inline-flex items-center gap-2 text-sm font-medium transition hover:text-[#1D2D50]"
        >
          <ArrowLeft className="size-4" />
          Back to home
        </Link>

        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="public-muted-secondary text-xs font-bold uppercase tracking-widest">
              Registration tracking
            </p>

            <h1 className="public-heading mt-2 text-2xl font-bold sm:text-3xl">
              Hello, {firstName}
            </h1>

            <p className="public-description mt-2 text-sm">
              Here&apos;s the latest update on your{" "}
              {isGiveaway ? "giveaway" : "event"} registration.
            </p>
          </div>

          <StatusBadge status={status} />
        </div>

        <div className="public-panel mt-6 rounded-xl p-4">
          <p className="public-muted text-xs font-medium">
            Your reference number
          </p>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-lg font-bold tracking-wide text-[#1D2D50]">
              {referenceCode}
            </p>

            <button
              type="button"
              onClick={copyReference}
              className="public-button-secondary inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition"
            >
              <Copy className="size-3.5" />
              Copy
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

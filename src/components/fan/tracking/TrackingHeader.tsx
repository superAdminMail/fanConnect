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
    <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div className="border-b border-gray-100 p-6 sm:p-8">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-violet-600"
        >
          <ArrowLeft className="size-4" />
          Back to home
        </Link>

        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-violet-600">
              Registration tracking
            </p>

            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              Hello, {firstName}
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Here&apos;s the latest update on your{" "}
              {isGiveaway ? "giveaway" : "event"} registration.
            </p>
          </div>

          <StatusBadge status={status} />
        </div>

        <div className="mt-6 rounded-xl bg-gray-50 p-4">
          <p className="text-xs font-medium text-gray-500">
            Your reference number
          </p>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-lg font-bold tracking-wide">
              {referenceCode}
            </p>

            <button
              type="button"
              onClick={copyReference}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold transition hover:bg-gray-100"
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

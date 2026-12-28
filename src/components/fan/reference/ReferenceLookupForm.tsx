"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Hash, Loader2, Search } from "lucide-react";
import { toast } from "sonner";
import { lookupFanReferenceAction } from "@/src/actions/fan/fan-reference-lookup";
import type { FanReferenceLookupState } from "@/src/lib/types/actions";
import { routes } from "@/src/routes";

const initialFanReferenceLookupState: FanReferenceLookupState = {
  status: "idle",
  message: "",
};

export default function ReferenceLookupForm() {
  const router = useRouter();

  const [state, formAction, isPending] = useActionState(
    lookupFanReferenceAction,
    initialFanReferenceLookupState,
  );

  const [referenceCode, setReferenceCode] = useState("");

  useEffect(() => {
    if (state.status === "error") {
      toast.error(state.message);
    }

    if (state.status === "success" && state.referenceCode) {
      router.push(routes.registration.track(state.referenceCode));
    }
  }, [state, router]);

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex size-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
        <Search className="size-5" />
      </div>

      <h2 className="mt-5 text-lg font-bold text-[#171827]">
        Already registered?
      </h2>

      <p className="mt-2 text-sm leading-6 text-gray-500">
        Enter your fan reference number to view your registration and track its
        progress.
      </p>

      <form action={formAction} className="mt-6 space-y-4">
        <div className="space-y-2">
          <label
            htmlFor="referenceCode"
            className="text-sm font-medium text-gray-700"
          >
            Reference number
          </label>

          <div className="relative">
            <Hash className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400" />

            <input
              id="referenceCode"
              name="referenceCode"
              type="text"
              value={referenceCode}
              onChange={(event) =>
                setReferenceCode(event.target.value.toUpperCase())
              }
              placeholder="e.g. FAN-2026-ABC123"
              autoComplete="off"
              required
              className="h-12 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-3 text-sm uppercase outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending || !referenceCode.trim()}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#171827] px-4 text-sm font-semibold text-white transition hover:bg-[#292a3d] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Checking reference...
            </>
          ) : (
            <>
              Find my registration
              <ArrowRight className="size-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}

"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Hash, Loader2, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { lookupFanReferenceAction } from "@/src/actions/fan/fan-reference-lookup";
import type { FanReferenceLookupState } from "@/src/lib/types/actions";
import { routes } from "@/src/routes";

const FAN_REFERENCE_STORAGE_KEY = "fan-connect-reference";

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
  const [hasSavedReference, setHasSavedReference] = useState(false);

  useEffect(() => {
    const savedReference = localStorage.getItem(FAN_REFERENCE_STORAGE_KEY);

    if (savedReference) {
      setReferenceCode(savedReference);
      setHasSavedReference(true);
    }
  }, []);

  useEffect(() => {
    if (state.status === "error") {
      toast.error(state.message);
    }

    if (state.status === "success" && state.referenceCode) {
      const normalizedReference = state.referenceCode.trim().toUpperCase();

      localStorage.setItem(FAN_REFERENCE_STORAGE_KEY, normalizedReference);

      setReferenceCode(normalizedReference);
      setHasSavedReference(true);

      router.push(routes.registration.track(normalizedReference));
    }
  }, [state, router]);

  const handleClearSavedReference = () => {
    localStorage.removeItem(FAN_REFERENCE_STORAGE_KEY);
    setReferenceCode("");
    setHasSavedReference(false);
  };

  return (
    <div className="w-full">
      <div className="flex size-10 items-center justify-center rounded-xl bg-[#E8E3D7] text-[#1D2D50] sm:size-11">
        <Search className="size-5" />
      </div>

      <h2 className="public-heading mt-4 text-base font-bold sm:mt-5 sm:text-lg">
        Already registered?
      </h2>

      <p className="public-description mt-2 text-sm leading-6">
        Enter your fan reference number to view your registration and track its
        progress.
      </p>

      <form action={formAction} className="mt-5 space-y-4 sm:mt-6 sm:space-y-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <label
              htmlFor="referenceCode"
              className="text-sm font-semibold text-[#25251F]"
            >
              Reference number
            </label>

            {hasSavedReference && (
              <button
                type="button"
                onClick={handleClearSavedReference}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#706B60] transition hover:text-[#1D2D50]"
              >
                <Trash2 className="size-3.5 shrink-0" />
                Clear saved reference
              </button>
            )}
          </div>

          <div className="relative">
            <Hash className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#817968]" />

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
              className="h-12 w-full min-w-0 rounded-lg border border-[#C8C0B0] bg-white pl-10 pr-3 text-sm uppercase text-[#25251F] outline-none transition placeholder:normal-case placeholder:text-[#817968] focus:border-[#1D2D50] focus:ring-4 focus:ring-[#1D2D50]/10 sm:h-[52px]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending || !referenceCode.trim()}
          className="public-button flex h-12 w-full items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition focus:outline-none focus:ring-4 focus:ring-[#1D2D50]/15 disabled:cursor-not-allowed disabled:opacity-50 sm:h-[52px]"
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

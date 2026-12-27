"use client";

import { useState, useTransition } from "react";
import { Check, Copy, ExternalLink, Link2, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";

import { createCampaignAccessAction } from "@/src/actions/admin/campaigns/campaign-access";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Button } from "../../ui/button";

type CampaignAccessGeneratorProps = {
  campaignId: string;
  onCreated?: () => void;
};

type GeneratedLink = {
  registrationUrl: string;
  expiresAt: string | null;
  maxUses: number | null;
};

export default function CampaignAccessGenerator({
  campaignId,
  onCreated,
}: CampaignAccessGeneratorProps) {
  const [expiresAt, setExpiresAt] = useState("");
  const [maxUses, setMaxUses] = useState("");
  const [generatedLink, setGeneratedLink] = useState<GeneratedLink | null>(
    null,
  );
  const [isCopied, setIsCopied] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleGenerate() {
    const parsedMaxUses = maxUses.trim() ? Number(maxUses) : null;

    if (
      parsedMaxUses !== null &&
      (!Number.isSafeInteger(parsedMaxUses) || parsedMaxUses < 1)
    ) {
      toast.error("Enter a valid maximum registration limit.");
      return;
    }

    let expiryValue: string | null = null;

    if (expiresAt) {
      const expiryDate = new Date(expiresAt);

      if (
        !Number.isFinite(expiryDate.getTime()) ||
        expiryDate.getTime() <= Date.now()
      ) {
        toast.error("The expiry date must be in the future.");
        return;
      }

      expiryValue = expiryDate.toISOString();
    }

    startTransition(async () => {
      const result = await createCampaignAccessAction({
        campaignId,
        expiresAt: expiryValue,
        maxUses: parsedMaxUses,
      });

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      setGeneratedLink({
        registrationUrl: result.registrationUrl,
        expiresAt: result.expiresAt,
        maxUses: result.maxUses,
      });

      setExpiresAt("");
      setMaxUses("");
      setIsCopied(false);
      onCreated?.();

      toast.success(result.message);
    });
  }

  async function handleCopy() {
    if (!generatedLink) return;

    try {
      await navigator.clipboard.writeText(generatedLink.registrationUrl);
      setIsCopied(true);
      toast.success("Registration link copied.");
    } catch {
      toast.error("Unable to copy the registration link.");
    }
  }

  function formatDate(value: string | null) {
    if (!value) return "No expiry";

    return new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(value));
  }

  return (
    <div className="space-y-5 rounded-xl border p-5">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Link2 className="h-5 w-5 text-primary" />
          <h3 className="font-semibold">Generate registration link</h3>
        </div>

        <p className="text-sm text-muted-foreground">
          Create a secure link that fans can use to register for this campaign.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="campaign-access-expiry">Expiry date (optional)</Label>

          <Input
            id="campaign-access-expiry"
            type="datetime-local"
            value={expiresAt}
            onChange={(event) => setExpiresAt(event.target.value)}
            disabled={isPending}
          />

          <p className="text-xs text-muted-foreground">
            Leave empty for a link that does not expire automatically.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="campaign-access-max-uses">
            Maximum registrations (optional)
          </Label>

          <Input
            id="campaign-access-max-uses"
            type="number"
            min="1"
            step="1"
            placeholder="Unlimited"
            value={maxUses}
            onChange={(event) => setMaxUses(event.target.value)}
            disabled={isPending}
          />

          <p className="text-xs text-muted-foreground">
            Leave empty to allow unlimited registrations.
          </p>
        </div>
      </div>

      <Button type="button" onClick={handleGenerate} disabled={isPending}>
        {isPending ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Plus className="mr-2 h-4 w-4" />
        )}
        Generate registration link
      </Button>

      {generatedLink && (
        <div className="space-y-4 rounded-lg border bg-muted/30 p-4">
          <div className="flex items-center gap-2">
            <Check className="h-5 w-5 text-green-600" />
            <p className="font-medium">Registration link generated</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="generated-registration-link">
              Registration URL
            </Label>

            <Input
              id="generated-registration-link"
              value={generatedLink.registrationUrl}
              readOnly
              className="font-mono text-xs"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={handleCopy}>
              {isCopied ? (
                <Check className="mr-2 h-4 w-4" />
              ) : (
                <Copy className="mr-2 h-4 w-4" />
              )}
              {isCopied ? "Copied" : "Copy link"}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() =>
                window.open(
                  generatedLink.registrationUrl,
                  "_blank",
                  "noopener,noreferrer",
                )
              }
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              Open link
            </Button>
          </div>

          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <p className="text-muted-foreground">Expiry</p>
              <p className="font-medium">
                {formatDate(generatedLink.expiresAt)}
              </p>
            </div>

            <div>
              <p className="text-muted-foreground">Registration limit</p>
              <p className="font-medium">
                {generatedLink.maxUses ?? "Unlimited"}
              </p>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            You can return to the existing access links below to copy this URL
            again or deactivate it.
          </p>
        </div>
      )}
    </div>
  );
}

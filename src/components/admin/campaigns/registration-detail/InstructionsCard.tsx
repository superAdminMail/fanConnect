import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import type { AdminCampaignRegistrationDetailDTO } from "@/src/lib/types/dto/admin-campaign-registration-detail.dto";
import { formatDate, StatusBadge } from "./registration-detail-shared";

type InstructionsCardProps = {
  instructions: AdminCampaignRegistrationDetailDTO["instructions"];
};

export function InstructionsCard({ instructions }: InstructionsCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Instructions</CardTitle>
      </CardHeader>

      <CardContent>
        {instructions.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No instructions have been issued.
          </p>
        ) : (
          <div className="space-y-5">
            {instructions.map((instruction) => (
              <div
                key={instruction.id}
                className="space-y-3 rounded-lg border p-4"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">
                      Instruction {instruction.position}
                    </p>
                    <h3 className="font-medium">{instruction.title}</h3>
                  </div>

                  <StatusBadge status={instruction.status} />
                </div>

                {instruction.description && (
                  <p className="text-sm text-muted-foreground">
                    {instruction.description}
                  </p>
                )}

                {instruction.details && (
                  <div className="whitespace-pre-wrap rounded-md bg-muted/50 p-3 text-sm">
                    {instruction.details}
                  </div>
                )}

                <div className="grid gap-3 border-t pt-3 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-muted-foreground">Issued</p>
                    <p className="text-sm font-medium">
                      {formatDate(instruction.issuedAt)}
                    </p>
                  </div>

                  {instruction.settledAt && (
                    <div>
                      <p className="text-xs text-muted-foreground">Settled</p>
                      <p className="text-sm font-medium">
                        {formatDate(instruction.settledAt)}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

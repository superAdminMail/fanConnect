import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import type { AdminCampaignRegistrationDetailDTO } from "@/src/lib/types/dto/admin-campaign-registration-detail.dto";
import { formatDate } from "./registration-detail-shared";

type UploadedFilesCardProps = {
  files: AdminCampaignRegistrationDetailDTO["files"];
};

export function UploadedFilesCard({ files }: UploadedFilesCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Uploaded Files</CardTitle>
      </CardHeader>

      <CardContent>
        {files.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No additional files have been uploaded.
          </p>
        ) : (
          <div className="space-y-3">
            {files.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <p className="break-all text-sm font-medium">
                    {item.file.originalName}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    {item.purpose?.replaceAll("_", " ") || "General upload"}
                    {" · "}
                    {item.file.mimeType}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    Uploaded {formatDate(item.createdAt)}
                  </p>
                </div>

                {item.file.url ? (
                  <a
                    href={item.file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 text-sm font-medium text-primary underline underline-offset-4"
                  >
                    View file
                  </a>
                ) : (
                  <span className="shrink-0 text-sm text-muted-foreground">
                    Preview unavailable
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

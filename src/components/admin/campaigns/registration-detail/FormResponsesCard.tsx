import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";

type FormResponsesCardProps = {
  responses: string | null;
};

export function FormResponsesCard({ responses }: FormResponsesCardProps) {
  if (!responses) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Additional form responses</CardTitle>
      </CardHeader>

      <CardContent>
        <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg border bg-muted/30 p-4 text-xs">
          {responses}
        </pre>
      </CardContent>
    </Card>
  );
}

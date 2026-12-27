"use client";

import { useMemo, useState } from "react";
import type { ElementType } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  ArrowLeft,
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  Trophy,
  CreditCard,
  Eye,
  RefreshCw,
} from "lucide-react";

import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/src/components/ui/card";
import { Badge } from "@/src/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";

import type {
  AdminCampaignRegistrationDTO,
  AdminCampaignRegistrationsDTO,
} from "@/src/lib/types/dto/admin-campaign-registrations.dto";

type RegistrationStatus = AdminCampaignRegistrationDTO["status"];
type WinningStatus = AdminCampaignRegistrationDTO["winningStatus"];
type PaymentStatus = NonNullable<
  AdminCampaignRegistrationDTO["supportPayment"]
>["status"];

type CampaignRegistrationsClientProps = {
  campaignId: string;
  initialData: AdminCampaignRegistrationsDTO;
};

const registrationStatusLabels: Record<RegistrationStatus, string> = {
  PENDING: "Pending",
  UNDER_REVIEW: "Under review",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};

const registrationStatusStyles: Record<RegistrationStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  UNDER_REVIEW: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  APPROVED: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  REJECTED: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
};

const winningStatusLabels: Record<WinningStatus, string> = {
  PENDING: "Not assigned",
  WON: "Winner",
  NOT_SELECTED: "Not selected",
};

const paymentStatusLabels: Record<PaymentStatus, string> = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function StatCard({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: number;
  icon: ElementType;
}) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between p-5">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-2xl font-semibold">{value.toLocaleString()}</p>
        </div>
        <div className="rounded-lg bg-muted p-3">
          <Icon className="size-5 text-muted-foreground" />
        </div>
      </CardContent>
    </Card>
  );
}

export default function CampaignRegistrationsClient({
  campaignId,
  initialData,
}: CampaignRegistrationsClientProps) {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [registrationFilter, setRegistrationFilter] = useState("ALL");
  const [winningFilter, setWinningFilter] = useState("ALL");
  const [paymentFilter, setPaymentFilter] = useState("ALL");

  const data = initialData;

  const filteredRegistrations = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return data.registrations.filter((registration) => {
      const searchableValues = [
        registration.referenceCode,
        registration.fan.firstName,
        registration.fan.lastName,
        registration.fan.email ?? "",
        registration.fan.phone ?? "",
      ];

      const matchesSearch =
        !normalizedSearch ||
        searchableValues.some((value) =>
          value.toLowerCase().includes(normalizedSearch),
        );

      const matchesRegistration =
        registrationFilter === "ALL" ||
        registration.status === registrationFilter;

      const matchesWinning =
        data.campaign.type !== "GIVEAWAY" ||
        winningFilter === "ALL" ||
        registration.winningStatus === winningFilter;

      const matchesPayment =
        data.campaign.type !== "EVENT" ||
        paymentFilter === "ALL" ||
        registration.supportPayment?.status === paymentFilter;

      return (
        matchesSearch && matchesRegistration && matchesWinning && matchesPayment
      );
    });
  }, [data, search, registrationFilter, winningFilter, paymentFilter]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              router.push(`/account/dashboard/admin/campaigns/${campaignId}`)
            }
          >
            <ArrowLeft className="mr-2 size-4" />
            Back to campaign
          </Button>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">
                Registrations
              </h1>
              <Badge variant="outline">{data.campaign.type}</Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {data.campaign.title}
            </p>
          </div>
        </div>

        <Button variant="outline" onClick={() => router.refresh()}>
          <RefreshCw className="mr-2 size-4" />
          Refresh
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total registrations"
          value={data.stats.total}
          icon={Users}
        />
        <StatCard
          title="Pending review"
          value={data.stats.pending}
          icon={Clock}
        />
        <StatCard
          title="Approved"
          value={data.stats.approved}
          icon={CheckCircle2}
        />
        <StatCard title="Rejected" value={data.stats.rejected} icon={XCircle} />
      </div>

      {data.campaign.type === "GIVEAWAY" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <StatCard
            title="Under review"
            value={data.stats.underReview}
            icon={Clock}
          />
          <StatCard title="Winners" value={data.stats.winners} icon={Trophy} />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            title="Payments pending"
            value={data.stats.supportPaymentsPending}
            icon={CreditCard}
          />
          <StatCard
            title="Payments approved"
            value={data.stats.supportPaymentsApproved}
            icon={CheckCircle2}
          />
          <StatCard
            title="Payments rejected"
            value={data.stats.supportPaymentsRejected}
            icon={XCircle}
          />
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>All registrations</CardTitle>
          <CardDescription>
            Search and filter fans registered for this campaign.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, email, phone or reference..."
                className="pl-9"
              />
            </div>

            <Select
              value={registrationFilter}
              onValueChange={(value) => setRegistrationFilter(value ?? "ALL")}
            >
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="Registration status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All registration statuses</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="UNDER_REVIEW">Under review</SelectItem>
                <SelectItem value="APPROVED">Approved</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
              </SelectContent>
            </Select>

            {data.campaign.type === "GIVEAWAY" && (
              <Select
                value={winningFilter}
                onValueChange={(value) => setWinningFilter(value ?? "ALL")}
              >
                <SelectTrigger className="w-full lg:w-44">
                  <SelectValue placeholder="Winning status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All winning statuses</SelectItem>
                  <SelectItem value="PENDING">Not assigned</SelectItem>
                  <SelectItem value="WON">Winner</SelectItem>
                  <SelectItem value="NOT_SELECTED">Not selected</SelectItem>
                </SelectContent>
              </Select>
            )}

            {data.campaign.type === "EVENT" && (
              <Select
                value={paymentFilter}
                onValueChange={(value) => setPaymentFilter(value ?? "ALL")}
              >
                <SelectTrigger className="w-full lg:w-44">
                  <SelectValue placeholder="Payment status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All payment statuses</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="APPROVED">Approved</SelectItem>
                  <SelectItem value="REJECTED">Rejected</SelectItem>
                </SelectContent>
              </Select>
            )}
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fan</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead>Registration</TableHead>
                  <TableHead>
                    {data.campaign.type === "GIVEAWAY" ? "Winning" : "Payment"}
                  </TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredRegistrations.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="h-32 text-center text-muted-foreground"
                    >
                      No registrations found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRegistrations.map((registration) => (
                    <TableRow key={registration.id}>
                      <TableCell>
                        <div className="font-medium">
                          {registration.fan.firstName}{" "}
                          {registration.fan.lastName}
                        </div>
                      </TableCell>

                      <TableCell>
                        <span className="font-mono text-xs">
                          {registration.referenceCode}
                        </span>
                      </TableCell>

                      <TableCell>
                        <div className="space-y-1 text-sm">
                          <p>{registration.fan.email ?? "—"}</p>
                          <p className="text-muted-foreground">
                            {registration.fan.phone ?? "—"}
                          </p>
                        </div>
                      </TableCell>

                      <TableCell className="whitespace-nowrap text-sm">
                        {formatDate(registration.submittedAt)}
                      </TableCell>

                      <TableCell>
                        <Badge
                          className={
                            registrationStatusStyles[registration.status]
                          }
                        >
                          {registrationStatusLabels[registration.status]}
                        </Badge>
                      </TableCell>

                      <TableCell>
                        {data.campaign.type === "GIVEAWAY" ? (
                          <Badge variant="outline">
                            {winningStatusLabels[registration.winningStatus]}
                          </Badge>
                        ) : registration.supportPayment ? (
                          <Badge variant="outline">
                            {
                              paymentStatusLabels[
                                registration.supportPayment.status
                              ]
                            }
                          </Badge>
                        ) : (
                          <span className="text-sm text-muted-foreground">
                            No payment
                          </span>
                        )}
                      </TableCell>

                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          render={
                            <Link
                              href={`/account/dashboard/admin/campaigns/${campaignId}/registrations/${registration.id}`}
                            />
                          }
                        >
                          <Eye className="mr-2 size-4" />
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <p className="text-sm text-muted-foreground">
            Showing {filteredRegistrations.length} of{" "}
            {data.registrations.length} registrations.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

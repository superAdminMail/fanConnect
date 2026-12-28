"use client";

import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Mail,
  Phone,
  Users,
  UserRoundCheck,
  ClipboardList,
  MapPin,
  Search,
} from "lucide-react";

import type { AdminFansDTO } from "@/src/lib/types/dto/admin-fans.dto";

import { Card, CardContent } from "@/src/components/ui/card";
import { Input } from "@/src/components/ui/input";
import { Button } from "@/src/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";

type AdminFansTableProps = {
  data: AdminFansDTO;
};

type SortDirection = "asc" | "desc";

const PAGE_SIZE = 10;

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

function getLocation(location: AdminFansDTO["fans"][number]["location"]) {
  return (
    [location.city, location.state, location.country]
      .filter(Boolean)
      .join(", ") || "Not provided"
  );
}

export default function AdminFansTable({ data }: AdminFansTableProps) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const filteredFans = useMemo(() => {
    const query = search.trim().toLowerCase();

    return [...data.fans]
      .filter((fan) => {
        if (!query) return true;

        const searchableValues = [
          fan.firstName,
          fan.lastName,
          fan.email,
          fan.phone,
          fan.location.city,
          fan.location.state,
          fan.location.country,
        ];

        return searchableValues.some((value) =>
          value?.toLowerCase().includes(query),
        );
      })
      .sort((a, b) => {
        const comparison =
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();

        return sortDirection === "desc" ? -comparison : comparison;
      });
  }, [data.fans, search, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(filteredFans.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  const paginatedFans = filteredFans.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const toggleSort = () => {
    setSortDirection((current) => (current === "desc" ? "asc" : "desc"));
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Total fans</p>
              <p className="text-2xl font-bold">{data.stats.total}</p>
            </div>
            <div className="rounded-xl bg-primary/10 p-3 text-primary">
              <Users className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">With email</p>
              <p className="text-2xl font-bold">{data.stats.withEmail}</p>
            </div>
            <div className="rounded-xl bg-blue-500/10 p-3 text-blue-600">
              <Mail className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">With phone</p>
              <p className="text-2xl font-bold">{data.stats.withPhone}</p>
            </div>
            <div className="rounded-xl bg-green-500/10 p-3 text-green-600">
              <Phone className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">
                Campaign registrations
              </p>
              <p className="text-2xl font-bold">
                {data.stats.totalRegistrations}
              </p>
            </div>
            <div className="rounded-xl bg-orange-500/10 p-3 text-orange-600">
              <ClipboardList className="size-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="space-y-5 p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">All fans</h2>
              <p className="text-sm text-muted-foreground">
                {filteredFans.length}{" "}
                {filteredFans.length === 1 ? "fan" : "fans"} found
              </p>
            </div>

            <div className="relative w-full sm:max-w-sm">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => handleSearch(event.target.value)}
                placeholder="Search name, email, phone..."
                className="pl-9"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fan</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Campaigns</TableHead>
                  <TableHead>
                    <button
                      type="button"
                      onClick={toggleSort}
                      className="inline-flex items-center gap-2 font-medium hover:text-foreground"
                    >
                      Joined
                      {sortDirection === "desc" ? (
                        <ArrowDown className="size-3.5" />
                      ) : (
                        <ArrowUp className="size-3.5" />
                      )}
                      <ArrowUpDown className="size-3.5 text-muted-foreground" />
                    </button>
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {paginatedFans.length > 0 ? (
                  paginatedFans.map((fan) => (
                    <TableRow key={fan.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                            {fan.firstName.charAt(0)}
                            {fan.lastName.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium">
                              {fan.firstName} {fan.lastName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Fan ID: {fan.id.slice(0, 8)}
                            </p>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="space-y-1">
                          {fan.email ? (
                            <p className="flex items-center gap-2 text-sm">
                              <Mail className="size-3.5 text-muted-foreground" />
                              {fan.email}
                            </p>
                          ) : (
                            <p className="text-sm text-muted-foreground">
                              No email
                            </p>
                          )}

                          {fan.phone ? (
                            <p className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Phone className="size-3.5" />
                              {fan.phone}
                            </p>
                          ) : null}
                        </div>
                      </TableCell>

                      <TableCell>
                        <p className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="size-3.5 shrink-0" />
                          {getLocation(fan.location)}
                        </p>
                      </TableCell>

                      <TableCell>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium">
                          <ClipboardList className="size-3.5" />
                          {fan.campaignCount}
                        </span>
                      </TableCell>

                      <TableCell className="text-sm text-muted-foreground">
                        {formatDate(fan.createdAt)}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-32 text-center">
                      <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <UserRoundCheck className="size-8 opacity-50" />
                        <p className="text-sm font-medium">
                          {search ? "No fans found" : "No fans registered yet"}
                        </p>
                        <p className="text-xs">
                          {search
                            ? "Try a different search term."
                            : "Fans will appear here after registering for campaigns."}
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex flex-col justify-between gap-3 border-t pt-4 sm:flex-row sm:items-center">
            <p className="text-sm text-muted-foreground">
              Showing{" "}
              {filteredFans.length === 0
                ? 0
                : (currentPage - 1) * PAGE_SIZE + 1}{" "}
              to {Math.min(currentPage * PAGE_SIZE, filteredFans.length)} of{" "}
              {filteredFans.length} fans
            </p>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={currentPage <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                Previous
              </Button>

              <span className="px-2 text-sm text-muted-foreground">
                {currentPage} / {totalPages}
              </span>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

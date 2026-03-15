import Link from "next/link";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";
import { ReservasFilters } from "@/app/(admin)/admin/reservas/reservas-filters";

const STATUS_LABEL: Record<string, string> = {
  PENDING: "Pendiente",
  CONFIRMED: "Confirmada",
  CHECKED_IN: "En curso",
  CHECKED_OUT: "Finalizada",
  CANCELLED: "Cancelada",
  NO_SHOW: "No show",
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(d: Date) {
  return new Intl.DateTimeFormat("es-CL", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

type SearchParams = { [key: string]: string | string[] | undefined };

async function getReservations(searchParams: SearchParams) {
  const recinto = typeof searchParams.recinto === "string" ? searchParams.recinto : undefined;
  const status = typeof searchParams.status === "string" ? searchParams.status : undefined;
  const dateFrom = typeof searchParams.dateFrom === "string" ? searchParams.dateFrom : undefined;
  const dateTo = typeof searchParams.dateTo === "string" ? searchParams.dateTo : undefined;

  return prisma.reservation.findMany({
    where: {
      ...(recinto && { unit: { propertyId: recinto } }),
      ...(status && { status: status as "PENDING" | "CONFIRMED" | "CHECKED_IN" | "CHECKED_OUT" | "CANCELLED" | "NO_SHOW" }),
      ...(dateFrom && { checkOut: { gte: new Date(dateFrom) } }),
      ...(dateTo && { checkIn: { lte: new Date(dateTo + "T23:59:59") } }),
    },
    orderBy: { checkIn: "desc" },
    take: 100,
    include: {
      unit: { select: { name: true, property: { select: { name: true } } } },
      guest: { select: { firstName: true, lastName: true, email: true } },
    },
  });
}

async function getProperties() {
  return prisma.property.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true },
  });
}

export default async function AdminReservasPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const [reservations, properties] = await Promise.all([
    getReservations(params),
    getProperties(),
  ]);

  return (
    <div className="font-display space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Reservas
        </h1>
        <p className="mt-1 text-base text-zinc-600 dark:text-zinc-400">
          Lista de reservas. Filtra por recinto, estado y rango de fechas.
        </p>
      </div>

      <Suspense fallback={<div className="h-[72px] animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-800" />}>
        <ReservasFilters properties={properties} />
      </Suspense>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-lg">Listado</CardTitle>
          <span className="text-sm text-zinc-500 dark:text-zinc-400">
            {reservations.length} reserva{reservations.length !== 1 ? "s" : ""}
          </span>
        </CardHeader>
        <CardContent>
          {reservations.length === 0 ? (
            <p className="rounded-lg border border-dashed border-zinc-200 py-12 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
              No hay reservas que coincidan con los filtros.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Código</TableHead>
                  <TableHead>Huésped</TableHead>
                  <TableHead>Unidad / Recinto</TableHead>
                  <TableHead>Check-in</TableHead>
                  <TableHead>Check-out</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {reservations.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono text-sm font-medium">
                      {r.code}
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">
                          {r.guest.firstName} {r.guest.lastName}
                        </p>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          {r.guest.email}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{r.unit.name}</p>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          {r.unit.property.name}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="text-zinc-700 dark:text-zinc-300">
                      {formatDate(r.checkIn)}
                    </TableCell>
                    <TableCell className="text-zinc-700 dark:text-zinc-300">
                      {formatDate(r.checkOut)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          r.status === "PENDING"
                            ? "secondary"
                            : r.status === "CANCELLED" || r.status === "NO_SHOW"
                              ? "destructive"
                              : "default"
                        }
                      >
                        {STATUS_LABEL[r.status] ?? r.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">
                      {formatCurrency(Number(r.totalPrice))}
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" className="size-8" asChild>
                        <Link href={`/admin/reservas/${r.id}`} aria-label="Ver detalle">
                          <Eye className="size-4" />
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

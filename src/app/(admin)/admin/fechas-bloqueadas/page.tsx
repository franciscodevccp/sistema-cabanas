import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { FechasBloqueadasFilters } from "@/app/(admin)/admin/fechas-bloqueadas/fechas-bloqueadas-filters";

function formatDate(d: Date) {
  return new Intl.DateTimeFormat("es-CL", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

type SearchParams = { [key: string]: string | string[] | undefined };

async function getBlockedDates(searchParams: SearchParams) {
  const unidad = typeof searchParams.unidad === "string" ? searchParams.unidad : undefined;

  return prisma.blockedDate.findMany({
    where: unidad ? { unitId: unidad } : undefined,
    orderBy: { startDate: "desc" },
    take: 100,
    include: {
      unit: {
        select: {
          id: true,
          name: true,
          property: { select: { name: true } },
        },
      },
    },
  });
}

async function getUnits() {
  return prisma.unit.findMany({
    where: { status: "ACTIVE" },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
}

export default async function AdminFechasBloqueadasPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const [blockedDates, units] = await Promise.all([
    getBlockedDates(params),
    getUnits(),
  ]);

  return (
    <div className="font-display space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Fechas bloqueadas
        </h1>
        <p className="mt-1 text-base text-zinc-600 dark:text-zinc-400">
          Mantención, uso personal, etc. Fechas en las que una unidad no está disponible.
        </p>
      </div>

      <FechasBloqueadasFilters units={units} />

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-lg">Listado</CardTitle>
          <span className="text-sm text-zinc-500 dark:text-zinc-400">
            {blockedDates.length} bloqueo{blockedDates.length !== 1 ? "s" : ""}
          </span>
        </CardHeader>
        <CardContent>
          {blockedDates.length === 0 ? (
            <p className="rounded-lg border border-dashed border-zinc-200 py-12 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
              No hay fechas bloqueadas registradas.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Unidad</TableHead>
                  <TableHead>Recinto</TableHead>
                  <TableHead>Desde</TableHead>
                  <TableHead>Hasta</TableHead>
                  <TableHead>Motivo</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {blockedDates.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="font-medium">{b.unit.name}</TableCell>
                    <TableCell className="text-zinc-600 dark:text-zinc-400">
                      {b.unit.property.name}
                    </TableCell>
                    <TableCell className="text-zinc-700 dark:text-zinc-300">
                      {formatDate(b.startDate)}
                    </TableCell>
                    <TableCell className="text-zinc-700 dark:text-zinc-300">
                      {formatDate(b.endDate)}
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate text-zinc-600 dark:text-zinc-400">
                      {b.reason ?? "—"}
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" className="size-8" asChild>
                        <Link
                          href={`/admin/alojamientos/unidades/${b.unit.id}?from=fechas-bloqueadas`}
                          aria-label="Ver unidad"
                        >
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

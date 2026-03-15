import Link from "next/link";
import { Suspense } from "react";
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
import { HuespedesSearch } from "./huespedes-search";

type SearchParams = { [key: string]: string | string[] | undefined };

async function getGuests(searchParams: SearchParams) {
  const q = typeof searchParams.q === "string" ? searchParams.q.trim() : undefined;
  const where = q
    ? {
        OR: [
          { firstName: { contains: q, mode: "insensitive" as const } },
          { lastName: { contains: q, mode: "insensitive" as const } },
          { email: { contains: q, mode: "insensitive" as const } },
          { phone: { contains: q, mode: "insensitive" as const } },
        ],
      }
    : {};

  return prisma.guest.findMany({
    where,
    orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
    take: 100,
    include: {
      _count: { select: { reservations: true } },
    },
  });
}

export default async function AdminHuespedesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const guests = await getGuests(params);

  return (
    <div className="font-display space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Huéspedes
        </h1>
        <p className="mt-1 text-base text-zinc-600 dark:text-zinc-400">
          Base de datos de clientes.
        </p>
      </div>

      <Suspense fallback={null}>
        <HuespedesSearch defaultValue={typeof params.q === "string" ? params.q : ""} />
      </Suspense>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-lg">Listado</CardTitle>
          <span className="text-sm text-zinc-500 dark:text-zinc-400">
            {guests.length} huésped{guests.length !== 1 ? "es" : ""}
          </span>
        </CardHeader>
        <CardContent>
          {guests.length === 0 ? (
            <p className="rounded-lg border border-dashed border-zinc-200 py-12 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
              No hay huéspedes que coincidan con la búsqueda.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Teléfono</TableHead>
                  <TableHead>RUT</TableHead>
                  <TableHead className="text-center">Reservas</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {guests.map((g) => (
                  <TableRow key={g.id}>
                    <TableCell>
                      <p className="font-medium">
                        {g.firstName} {g.lastName}
                      </p>
                    </TableCell>
                    <TableCell>
                      <a
                        href={`mailto:${g.email}`}
                        className="text-primary hover:underline"
                      >
                        {g.email}
                      </a>
                    </TableCell>
                    <TableCell>
                      <a
                        href={`tel:${g.phone.replace(/\s/g, "")}`}
                        className="text-zinc-700 hover:underline dark:text-zinc-300"
                      >
                        {g.phone}
                      </a>
                    </TableCell>
                    <TableCell className="font-mono text-sm text-zinc-600 dark:text-zinc-400">
                      {g.rut ?? "—"}
                    </TableCell>
                    <TableCell className="text-center tabular-nums">
                      {g._count.reservations}
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" className="size-8" asChild>
                        <Link
                          href={`/admin/huespedes/${g.id}`}
                          aria-label="Ver detalle"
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

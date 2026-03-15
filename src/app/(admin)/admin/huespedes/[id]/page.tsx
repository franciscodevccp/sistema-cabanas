import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Mail, Phone, FileText, Calendar, ExternalLink } from "lucide-react";

function formatDateLocal(d: Date) {
  return new Intl.DateTimeFormat("es-CL", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

const STATUS_LABEL: Record<string, string> = {
  PENDING: "Pendiente",
  CONFIRMED: "Confirmada",
  CHECKED_IN: "En curso",
  CHECKED_OUT: "Finalizada",
  CANCELLED: "Cancelada",
  NO_SHOW: "No show",
};

export default async function AdminHuespedDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const guest = await prisma.guest.findUnique({
    where: { id },
    include: {
      reservations: {
        orderBy: { checkIn: "desc" },
        take: 20,
        include: {
          unit: { select: { name: true, property: { select: { name: true } } } },
        },
      },
    },
  });

  if (!guest) notFound();

  const reservationCount = guest.reservations.length;
  const reservationLabel =
    reservationCount === 1
      ? "1 reserva reciente"
      : `${reservationCount} reservas recientes`;

  return (
    <div className="font-display space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" className="shrink-0" asChild>
          <Link href="/admin/huespedes" aria-label="Volver a huéspedes">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
            {guest.firstName} {guest.lastName}
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {guest.email}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Datos de contacto</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                <Mail className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Email
                </p>
                <a
                  href={`mailto:${guest.email}`}
                  className="mt-0.5 block truncate font-medium text-primary hover:underline"
                >
                  {guest.email}
                </a>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                <Phone className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Teléfono
                </p>
                <a
                  href={`tel:${guest.phone.replace(/\s/g, "")}`}
                  className="mt-0.5 block font-medium text-primary hover:underline dark:text-primary"
                >
                  {guest.phone}
                </a>
              </div>
            </div>
            {guest.rut && (
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                  <FileText className="size-5" />
                </span>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    RUT
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-medium text-zinc-900 dark:text-zinc-50">
                    {guest.rut}
                  </p>
                </div>
              </div>
            )}
            {guest.notes && (
              <div className="border-t border-zinc-100 pt-4 dark:border-zinc-800">
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Notas
                </p>
                <p className="mt-2 text-sm text-zinc-700 dark:text-zinc-300">
                  {guest.notes}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Calendar className="size-5 text-zinc-500" />
                Reservas
              </CardTitle>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                {reservationLabel}
              </p>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {guest.reservations.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
                Sin reservas registradas.
              </p>
            ) : (
              <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {guest.reservations.map((r) => (
                  <li
                    key={r.id}
                    className="flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-zinc-900 dark:text-zinc-50">
                        {r.unit.name} · {r.unit.property.name}
                      </p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-zinc-500 dark:text-zinc-400">
                        <span>
                          {formatDateLocal(r.checkIn)} → {formatDateLocal(r.checkOut)}
                        </span>
                        <span className="text-zinc-400 dark:text-zinc-500">·</span>
                        <span>{String(r.totalDays)} días</span>
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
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
                      <Button variant="outline" size="sm" className="gap-1" asChild>
                        <Link href={`/admin/reservas/${r.id}`}>
                          Ver
                          <ExternalLink className="size-3.5" />
                        </Link>
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

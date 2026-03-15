import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, Users, CreditCard, User, Home, ExternalLink } from "lucide-react";

const STATUS_LABEL: Record<string, string> = {
  PENDING: "Pendiente",
  CONFIRMED: "Confirmada",
  CHECKED_IN: "En curso",
  CHECKED_OUT: "Finalizada",
  CANCELLED: "Cancelada",
  NO_SHOW: "No show",
};

const PAYMENT_METHOD_LABEL: Record<string, string> = {
  TRANSFER: "Transferencia",
  CASH: "Efectivo",
  DEBIT: "Débito",
  CREDIT: "Crédito",
  WIX_STORE: "Tienda Wix",
  OTHER: "Otro",
};

const PAYMENT_STATUS_LABEL: Record<string, string> = {
  PENDING: "Pendiente",
  VERIFIED: "Verificado",
  REJECTED: "Rechazado",
  REFUNDED: "Reembolsado",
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
    month: "long",
    year: "numeric",
  }).format(d);
}

function DataRow({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0 border-b border-zinc-100 last:border-0 dark:border-zinc-800">
      <span className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400 shrink-0">
        {Icon && <Icon className="size-4" />}
        {label}
      </span>
      <span className="text-right text-sm font-medium text-zinc-900 dark:text-zinc-100">
        {value}
      </span>
    </div>
  );
}

export default async function AdminReservaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const reservation = await prisma.reservation.findUnique({
    where: { id },
    include: {
      unit: { include: { property: true } },
      guest: true,
      payments: true,
    },
  });

  if (!reservation) notFound();

  const statusVariant =
    reservation.status === "PENDING"
      ? "secondary"
      : reservation.status === "CANCELLED" || reservation.status === "NO_SHOW"
        ? "destructive"
        : "default";

  return (
    <div className="font-display space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" className="shrink-0" asChild>
          <Link href="/admin/reservas" aria-label="Volver a reservas">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
            Reserva {reservation.code}
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {reservation.guest.firstName} {reservation.guest.lastName} · {reservation.unit.name}
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calendar className="size-5 text-zinc-500" />
              Datos de la reserva
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-0">
            <DataRow
              label="Estado"
              value={
                <Badge variant={statusVariant}>
                  {STATUS_LABEL[reservation.status] ?? reservation.status}
                </Badge>
              }
            />
            <DataRow label="Check-in" value={formatDate(reservation.checkIn)} />
            <DataRow label="Check-out" value={formatDate(reservation.checkOut)} />
            <DataRow label="Días" value={String(reservation.totalDays)} />
            <DataRow
              label="Huéspedes"
              value={
                <>
                  {reservation.guestCount} adultos
                  {reservation.childrenCount > 0 && `, ${reservation.childrenCount} niños`}
                </>
              }
              icon={Users}
            />
            <DataRow
              label="Total"
              value={
                <span className="text-base text-zinc-900 dark:text-zinc-50">
                  {formatCurrency(Number(reservation.totalPrice))}
                </span>
              }
              icon={CreditCard}
            />
            {reservation.notes && (
              <div className="border-t border-zinc-100 pt-3 mt-3 dark:border-zinc-800">
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Notas
                </p>
                <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">{reservation.notes}</p>
              </div>
            )}
            {reservation.adminNotes && (
              <div className="border-t border-zinc-100 pt-3 mt-3 dark:border-zinc-800">
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Notas admin
                </p>
                <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">
                  {reservation.adminNotes}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <User className="size-5 text-zinc-500" />
              Huésped
            </CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href={`/admin/huespedes/${reservation.guest.id}`} className="gap-1">
                Ver ficha
                <ExternalLink className="size-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-0">
            <DataRow
              label="Nombre"
              value={`${reservation.guest.firstName} ${reservation.guest.lastName}`}
            />
            <DataRow
              label="Email"
              value={
                <a
                  href={`mailto:${reservation.guest.email}`}
                  className="text-primary hover:underline"
                >
                  {reservation.guest.email}
                </a>
              }
            />
            <DataRow
              label="Teléfono"
              value={
                <a href={`tel:${reservation.guest.phone}`} className="text-primary hover:underline">
                  {reservation.guest.phone}
                </a>
              }
            />
            {reservation.guest.rut && (
              <DataRow label="RUT" value={reservation.guest.rut} />
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Home className="size-5 text-zinc-500" />
              Unidad
            </CardTitle>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              {reservation.unit.property.name}
            </p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href={`/admin/alojamientos/unidades/${reservation.unit.id}`} className="gap-1">
              Ver unidad
              <ExternalLink className="size-3.5" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <p className="font-medium text-zinc-900 dark:text-zinc-50">{reservation.unit.name}</p>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {reservation.unit.description ?? "Sin descripción"}
          </p>
        </CardContent>
      </Card>

      {reservation.payments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Pagos</CardTitle>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {reservation.payments.length} pago{reservation.payments.length !== 1 ? "s" : ""}{" "}
              registrado{reservation.payments.length !== 1 ? "s" : ""}
            </p>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {reservation.payments.map((p) => (
                <li
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-zinc-50/50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900/30"
                >
                  <span className="font-semibold text-zinc-900 dark:text-zinc-50">
                    {formatCurrency(Number(p.amount))}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="font-normal">
                      {PAYMENT_METHOD_LABEL[p.method] ?? p.method}
                    </Badge>
                    <Badge
                      variant={
                        p.status === "VERIFIED"
                          ? "default"
                          : p.status === "PENDING"
                            ? "secondary"
                            : "destructive"
                      }
                    >
                      {PAYMENT_STATUS_LABEL[p.status] ?? p.status}
                    </Badge>
                    {p.paidAt && (
                      <span className="text-sm text-zinc-500 dark:text-zinc-400">
                        {formatDate(p.paidAt)}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

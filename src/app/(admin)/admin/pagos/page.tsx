import Link from "next/link";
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

const METHOD_LABEL: Record<string, string> = {
  TRANSFER: "Transferencia",
  CASH: "Efectivo",
  DEBIT: "Débito",
  CREDIT: "Crédito",
  WIX_STORE: "Tienda Wix",
  OTHER: "Otro",
};

const STATUS_LABEL: Record<string, string> = {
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
    month: "short",
    year: "numeric",
  }).format(d);
}

type SearchParams = { [key: string]: string | string[] | undefined };

async function getPayments(searchParams: SearchParams) {
  const status = typeof searchParams.status === "string" ? searchParams.status : undefined;
  const method = typeof searchParams.method === "string" ? searchParams.method : undefined;

  return prisma.payment.findMany({
    where: {
      ...(status && { status: status as "PENDING" | "VERIFIED" | "REJECTED" | "REFUNDED" }),
      ...(method && { method: method as "TRANSFER" | "CASH" | "DEBIT" | "CREDIT" | "WIX_STORE" | "OTHER" }),
    },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      reservation: {
        select: {
          id: true,
          code: true,
          guest: { select: { firstName: true, lastName: true } },
        },
      },
    },
  });
}

export default async function AdminPagosPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const payments = await getPayments(params);

  const totalVerified = payments
    .filter((p) => p.status === "VERIFIED")
    .reduce((sum, p) => sum + Number(p.amount), 0);
  const totalPending = payments
    .filter((p) => p.status === "PENDING")
    .reduce((sum, p) => sum + Number(p.amount), 0);

  return (
    <div className="font-display space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Pagos
        </h1>
        <p className="mt-1 text-base text-zinc-600 dark:text-zinc-400">
          Registro de pagos, abonos y saldos.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
              Total verificado (listado)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
              {formatCurrency(totalVerified)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
              Total pendiente (listado)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
              {formatCurrency(totalPending)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-lg">Listado</CardTitle>
          <span className="text-sm text-zinc-500 dark:text-zinc-400">
            {payments.length} pago{payments.length !== 1 ? "s" : ""}
          </span>
        </CardHeader>
        <CardContent>
          {payments.length === 0 ? (
            <p className="rounded-lg border border-dashed border-zinc-200 py-12 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
              No hay pagos registrados.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reserva</TableHead>
                  <TableHead>Huésped</TableHead>
                  <TableHead className="text-right">Monto</TableHead>
                  <TableHead>Método</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Fecha pago</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-mono text-sm font-medium">
                      <Link
                        href={`/admin/reservas/${p.reservation.id}`}
                        className="text-primary hover:underline"
                      >
                        {p.reservation.code}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <p className="font-medium">
                        {p.reservation.guest.firstName} {p.reservation.guest.lastName}
                      </p>
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">
                      {formatCurrency(Number(p.amount))}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {METHOD_LABEL[p.method] ?? p.method}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          p.status === "VERIFIED"
                            ? "default"
                            : p.status === "PENDING"
                              ? "secondary"
                              : p.status === "REJECTED"
                                ? "destructive"
                                : "secondary"
                        }
                      >
                        {STATUS_LABEL[p.status] ?? p.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-zinc-600 dark:text-zinc-400">
                      {p.paidAt ? formatDate(p.paidAt) : "—"}
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" className="size-8" asChild>
                        <Link
                          href={`/admin/reservas/${p.reservation.id}`}
                          aria-label="Ver reserva"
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

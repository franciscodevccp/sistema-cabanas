import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AlertCircle,
  CalendarCheck,
  Home,
  TrendingUp,
  Users,
} from "lucide-react";

const now = new Date();
const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

async function getDashboardStats() {
  const [
    totalReservations,
    pendingReservations,
    reservationsThisMonth,
    activeUnits,
    totalGuests,
    incomeThisMonth,
  ] = await Promise.all([
    prisma.reservation.count(),
    prisma.reservation.count({ where: { status: "PENDING" } }),
    prisma.reservation.count({
      where: {
        checkIn: { gte: startOfMonth },
        status: { not: "CANCELLED" },
      },
    }),
    prisma.unit.count({ where: { status: "ACTIVE" } }),
    prisma.guest.count(),
    prisma.payment
      .aggregate({
        where: {
          status: "VERIFIED",
          paidAt: { gte: startOfMonth },
        },
        _sum: { amount: true },
      })
      .then((r) => Number(r._sum.amount ?? 0)),
  ]);

  return {
    totalReservations,
    pendingReservations,
    reservationsThisMonth,
    activeUnits,
    totalGuests,
    incomeThisMonth,
  };
}

async function getUpcomingReservations() {
  return prisma.reservation.findMany({
    where: {
      checkIn: { gte: now },
      status: { notIn: ["CANCELLED", "NO_SHOW"] },
    },
    orderBy: { checkIn: "asc" },
    take: 5,
    include: {
      unit: { select: { name: true } },
      guest: { select: { firstName: true, lastName: true } },
    },
  });
}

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

const statusLabel: Record<string, string> = {
  PENDING: "Pendiente",
  CONFIRMED: "Confirmada",
  CHECKED_IN: "En curso",
  CHECKED_OUT: "Finalizada",
  CANCELLED: "Cancelada",
  NO_SHOW: "No show",
};

export default async function AdminDashboardPage() {
  const session = await auth();
  const stats = await getDashboardStats();
  const upcoming = await getUpcomingReservations();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Dashboard
        </h1>
        <p className="mt-1 text-base text-zinc-600 dark:text-zinc-400">
          Bienvenido, {session?.user?.name ?? session?.user?.email}.
        </p>
      </div>

      {/* Tarjetas de estadísticas */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
              Reservas totales
            </CardTitle>
            <CalendarCheck className="size-4 text-zinc-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              {stats.totalReservations}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
              Pendientes
            </CardTitle>
            <AlertCircle className="size-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              {stats.pendingReservations}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
              Reservas este mes
            </CardTitle>
            <CalendarCheck className="size-4 text-zinc-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              {stats.reservationsThisMonth}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
              Unidades activas
            </CardTitle>
            <Home className="size-4 text-zinc-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              {stats.activeUnits}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
              Huéspedes
            </CardTitle>
            <Users className="size-4 text-zinc-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              {stats.totalGuests}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
              Ingresos del mes
            </CardTitle>
            <TrendingUp className="size-4 text-zinc-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              {formatCurrency(stats.incomeThisMonth)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Próximas reservas */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Próximas reservas</CardTitle>
            <CardDescription>Las 5 próximas reservas por fecha de check-in</CardDescription>
          </div>
          <Link
            href="/admin/reservas"
            className="text-sm font-medium text-primary hover:underline"
          >
            Ver todas
          </Link>
        </CardHeader>
        <CardContent>
          {upcoming.length === 0 ? (
            <p className="rounded-lg border border-dashed border-zinc-200 py-8 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
              No hay reservas próximas.
            </p>
          ) : (
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {upcoming.map((r) => (
                <li key={r.id} className="flex items-center justify-between py-3 first:pt-0">
                  <div>
                    <p className="font-medium text-zinc-900 dark:text-zinc-50">
                      {r.guest.firstName} {r.guest.lastName}
                    </p>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      {r.unit.name} · {formatDate(r.checkIn)} → {formatDate(r.checkOut)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={r.status === "PENDING" ? "secondary" : "default"}>
                      {statusLabel[r.status] ?? r.status}
                    </Badge>
                    <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                      {formatCurrency(Number(r.totalPrice))}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

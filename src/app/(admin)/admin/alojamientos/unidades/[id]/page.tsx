import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Home, MapPin, Phone, Users, Bed, Bath, Car, Shirt, PawPrint } from "lucide-react";

const UNIT_TYPE_LABEL: Record<string, string> = {
  DOMO_FAMILIAR: "Domo familiar",
  DOMO_EXCELLENT: "Domo excellent",
  DOMO_PLAYA: "Domo playa",
  CABANA: "Cabaña",
};

const UNIT_STATUS_LABEL: Record<string, string> = {
  ACTIVE: "Activa",
  MAINTENANCE: "Mantención",
  INACTIVE: "Inactiva",
};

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
    <div className="flex items-center gap-3 py-2.5 border-b border-zinc-100 last:border-0 last:pb-0 dark:border-zinc-800">
      {Icon && (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
          <Icon className="size-4" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          {label}
        </p>
        <div className="mt-0.5 font-medium text-zinc-900 dark:text-zinc-50">
          {value}
        </div>
      </div>
    </div>
  );
}

export default async function AdminUnidadDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string }>;
}) {
  const { id } = await params;
  const { from } = await searchParams;
  const unit = await prisma.unit.findUnique({
    where: { id },
    include: { property: true },
  });

  if (!unit) notFound();

  const backHref = from === "fechas-bloqueadas" ? "/admin/fechas-bloqueadas" : "/admin/alojamientos";
  const backLabel =
    from === "fechas-bloqueadas" ? "Volver a Fechas bloqueadas" : "Volver a alojamientos";

  return (
    <div className="font-display space-y-8">
      {/* Cabecera */}
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50">
        <Button variant="ghost" size="icon" className="shrink-0" asChild>
          <Link href={backHref} aria-label={backLabel}>
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
            {unit.name}
          </h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
            <Home className="size-4 shrink-0" />
            {unit.property.name}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Badge variant="outline" className="font-medium">
            {UNIT_TYPE_LABEL[unit.type] ?? unit.type}
          </Badge>
          <Badge
            variant={
              unit.status === "ACTIVE"
                ? "default"
                : unit.status === "MAINTENANCE"
                  ? "secondary"
                  : "destructive"
            }
          >
            {UNIT_STATUS_LABEL[unit.status] ?? unit.status}
          </Badge>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Datos de la unidad */}
        <Card className="overflow-hidden">
          <CardHeader className="border-b border-zinc-100 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-900/30">
            <CardTitle className="text-lg">Datos de la unidad</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
              <div className="px-4">
                <DataRow
                  label="Capacidad máxima"
                  value={`${unit.maxCapacity} personas`}
                  icon={Users}
                />
              </div>
              <div className="px-4">
                <DataRow label="Habitaciones" value={String(unit.bedrooms)} icon={Bed} />
              </div>
              <div className="px-4">
                <DataRow label="Baños" value={String(unit.bathrooms)} icon={Bath} />
              </div>
              <div className="px-4">
                <DataRow
                  label="Estacionamiento"
                  value={`${unit.parkingSpots} vehículo${unit.parkingSpots !== 1 ? "s" : ""}`}
                  icon={Car}
                />
              </div>
              <div className="px-4">
                <DataRow
                  label="Ropa de cama incluida"
                  value={unit.includesBedding ? "Sí" : "No"}
                  icon={Shirt}
                />
              </div>
              <div className="px-4">
                <DataRow
                  label="Acepta mascotas"
                  value={unit.allowsPets ? "Sí" : "No"}
                  icon={PawPrint}
                />
              </div>
            </div>
            {unit.description && (
              <div className="border-t border-zinc-100 px-4 py-4 dark:border-zinc-800">
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Descripción
                </p>
                <p className="mt-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                  {unit.description}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recinto */}
        <Card className="overflow-hidden">
          <CardHeader className="border-b border-zinc-100 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-900/30">
            <CardTitle className="flex items-center gap-2 text-lg">
              <MapPin className="size-4 text-zinc-500" />
              Recinto
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 p-4">
            <div>
              <p className="font-semibold text-zinc-900 dark:text-zinc-50">
                {unit.property.name}
              </p>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                {unit.property.address}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="size-4 shrink-0 text-zinc-500" />
              <a
                href={`tel:${unit.property.phone.replace(/\s/g, "")}`}
                className="text-sm font-medium text-primary hover:underline"
              >
                {unit.property.phone}
              </a>
            </div>
            {unit.property.description && (
              <div className="rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-800/50">
                <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                  {unit.property.description}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

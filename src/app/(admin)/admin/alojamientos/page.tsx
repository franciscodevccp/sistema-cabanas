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
import { Eye, Home, MapPin } from "lucide-react";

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

async function getPropertiesWithUnits() {
  return prisma.property.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    include: {
      units: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });
}

export default async function AdminAlojamientosPage() {
  const properties = await getPropertiesWithUnits();

  return (
    <div className="font-display space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Alojamientos
        </h1>
        <p className="mt-1 text-base text-zinc-600 dark:text-zinc-400">
          Gestión de propiedades y unidades (domos, cabañas).
        </p>
      </div>

      {properties.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <p className="text-center text-zinc-500 dark:text-zinc-400">
              No hay recintos cargados. Ejecuta el seed para cargar datos de ejemplo.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {properties.map((property) => (
            <Card key={property.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-xl">
                      <Home className="size-5 text-zinc-500" />
                      {property.name}
                    </CardTitle>
                    {property.address && (
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400">
                        <MapPin className="size-3.5" />
                        {property.address}
                      </p>
                    )}
                  </div>
                  <Badge variant="secondary" className="shrink-0">
                    {property.units.length} unidad{property.units.length !== 1 ? "es" : ""}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {property.units.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-zinc-200 py-6 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
                    Sin unidades en este recinto.
                  </p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nombre</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead className="text-center">Capacidad</TableHead>
                        <TableHead className="text-center">Habitaciones</TableHead>
                        <TableHead className="text-center">Baños</TableHead>
                        <TableHead className="text-center">Estacionamiento</TableHead>
                        <TableHead className="w-12" />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {property.units.map((unit) => (
                        <TableRow key={unit.id}>
                          <TableCell className="font-medium">{unit.name}</TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {UNIT_TYPE_LABEL[unit.type] ?? unit.type}
                            </Badge>
                          </TableCell>
                          <TableCell>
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
                          </TableCell>
                          <TableCell className="text-center tabular-nums">
                            {unit.maxCapacity}
                          </TableCell>
                          <TableCell className="text-center tabular-nums">
                            {unit.bedrooms}
                          </TableCell>
                          <TableCell className="text-center tabular-nums">
                            {unit.bathrooms}
                          </TableCell>
                          <TableCell className="text-center tabular-nums">
                            {unit.parkingSpots}
                          </TableCell>
                          <TableCell>
                            <Button variant="ghost" size="icon" className="size-8" asChild>
                              <Link
                                href={`/admin/alojamientos/unidades/${unit.id}`}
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
          ))}
        </div>
      )}
    </div>
  );
}

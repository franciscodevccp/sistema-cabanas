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

const SEASON_LABEL: Record<string, string> = {
  LOW: "Baja",
  HIGH: "Alta",
  HOLIDAY: "Festivos",
  SPECIAL: "Especial",
};

const UNIT_TYPE_LABEL: Record<string, string> = {
  DOMO_FAMILIAR: "Domo familiar",
  DOMO_EXCELLENT: "Domo excellent",
  DOMO_PLAYA: "Domo playa",
  CABANA: "Cabaña",
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(value);
}

async function getPricingRules() {
  return prisma.pricingRule.findMany({
    where: { isActive: true },
    orderBy: [{ unitType: "asc" }, { unitId: "asc" }, { season: "asc" }, { minGuests: "asc" }],
    include: {
      unit: { select: { name: true } },
    },
  });
}

async function getPacks() {
  return prisma.pack.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
}

export default async function AdminPreciosPage() {
  const [rules, packs] = await Promise.all([getPricingRules(), getPacks()]);

  return (
    <div className="font-display space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Precios
        </h1>
        <p className="mt-1 text-base text-zinc-600 dark:text-zinc-400">
          Tarifas por temporada, personas y packs.
        </p>
      </div>

      {/* Tarifas por temporada y personas */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Tarifas por temporada y personas</CardTitle>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Precio por noche según temporada, tipo de unidad y cantidad de huéspedes.
          </p>
        </CardHeader>
        <CardContent>
          {rules.length === 0 ? (
            <p className="rounded-lg border border-dashed border-zinc-200 py-12 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
              No hay reglas de precio configuradas.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Temporada</TableHead>
                  <TableHead>Unidad / Tipo</TableHead>
                  <TableHead className="text-center">Huéspedes</TableHead>
                  <TableHead className="text-right">Precio/día</TableHead>
                  <TableHead className="text-center">Est. mín.</TableHead>
                  <TableHead>Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rules.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {SEASON_LABEL[r.season] ?? r.season}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-zinc-600 dark:text-zinc-400">
                      {r.unit ? r.unit.name : r.unitType ? UNIT_TYPE_LABEL[r.unitType] ?? r.unitType : "—"}
                    </TableCell>
                    <TableCell className="text-center tabular-nums">
                      {r.minGuests === r.maxGuests
                        ? String(r.minGuests)
                        : `${r.minGuests}-${r.maxGuests}`}
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">
                      {formatCurrency(Number(r.pricePerDay))}
                    </TableCell>
                    <TableCell className="text-center tabular-nums">
                      {r.minStayDays != null ? String(r.minStayDays) : "—"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={r.isActive ? "default" : "secondary"}>
                        {r.isActive ? "Activa" : "Inactiva"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Packs */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Packs</CardTitle>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Ofertas predefinidas por días y tipo de alojamiento.
          </p>
        </CardHeader>
        <CardContent>
          {packs.length === 0 ? (
            <p className="rounded-lg border border-dashed border-zinc-200 py-12 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
              No hay packs configurados.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead className="text-center">Huéspedes</TableHead>
                  <TableHead className="text-center">Días</TableHead>
                  <TableHead className="text-right">Precio original</TableHead>
                  <TableHead className="text-right">Precio oferta</TableHead>
                  <TableHead>Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {packs.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell>
                      {p.unitType ? (
                        <Badge variant="outline">
                          {UNIT_TYPE_LABEL[p.unitType] ?? p.unitType}
                        </Badge>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell className="text-center tabular-nums">
                      {p.minGuests === p.maxGuests
                        ? String(p.minGuests)
                        : `${p.minGuests}-${p.maxGuests}`}
                    </TableCell>
                    <TableCell className="text-center tabular-nums">
                      {String(p.daysIncluded)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-zinc-500 line-through dark:text-zinc-400">
                      {formatCurrency(Number(p.originalPrice))}
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">
                      {formatCurrency(Number(p.salePrice))}
                    </TableCell>
                    <TableCell>
                      <Badge variant={p.isActive ? "default" : "secondary"}>
                        {p.isActive ? "Activo" : "Inactivo"}
                      </Badge>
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

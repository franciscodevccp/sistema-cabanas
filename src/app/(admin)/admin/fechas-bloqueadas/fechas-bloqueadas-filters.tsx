"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Filter, X } from "lucide-react";

const ALL_UNIDAD = "__all__";

type Unit = { id: string; name: string };

const selectContentProps = {
  side: "bottom" as const,
  sideOffset: 4,
  avoidCollisions: false,
  position: "popper" as const,
  align: "start" as const,
  className: "font-display max-h-[280px] w-[var(--radix-select-trigger-width)]",
};

export function FechasBloqueadasFilters({ units }: { units: Unit[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [unidad, setUnidad] = useState(
    () =>
      (typeof searchParams.get("unidad") === "string"
        ? searchParams.get("unidad")!
        : ALL_UNIDAD)
  );

  const clearFilters = useCallback(() => {
    setUnidad(ALL_UNIDAD);
    router.push("/admin/fechas-bloqueadas");
  }, [router]);

  const hasActive =
    unidad && unidad !== ALL_UNIDAD;

  return (
    <div className="flex flex-wrap items-center gap-3 font-display">
      <div className="flex items-center gap-2">
        <Filter className="size-4 text-zinc-500" aria-hidden />
        <Select
          value={unidad}
          onValueChange={(v) => {
            setUnidad(v);
            const params = new URLSearchParams(searchParams.toString());
            if (v && v !== ALL_UNIDAD) params.set("unidad", v);
            else params.delete("unidad");
            const q = params.toString();
            router.push(
              q ? `/admin/fechas-bloqueadas?${q}` : "/admin/fechas-bloqueadas"
            );
          }}
        >
          <SelectTrigger
            className="w-[220px] font-display"
            aria-label="Filtrar por unidad"
          >
            <SelectValue placeholder="Unidad" />
          </SelectTrigger>
          <SelectContent {...selectContentProps}>
            <SelectItem value={ALL_UNIDAD} className="font-display">
              Todas las unidades
            </SelectItem>
            {units.map((u) => (
              <SelectItem key={u.id} value={u.id} className="font-display">
                {u.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {hasActive && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={clearFilters}
          className="text-zinc-600 dark:text-zinc-400"
        >
          <X className="mr-1 size-4" />
          Limpiar filtros
        </Button>
      )}
    </div>
  );
}

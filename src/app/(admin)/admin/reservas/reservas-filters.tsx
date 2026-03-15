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
import { DatePickerField } from "./date-picker-field";

const ALL_RECINTOS = "__all__";
const ALL_STATUS = "__all__";

type Property = { id: string; name: string };

const STATUS_OPTIONS = [
  { value: ALL_STATUS, label: "Todos los estados" },
  { value: "PENDING", label: "Pendiente" },
  { value: "CONFIRMED", label: "Confirmada" },
  { value: "CHECKED_IN", label: "En curso" },
  { value: "CHECKED_OUT", label: "Finalizada" },
  { value: "CANCELLED", label: "Cancelada" },
  { value: "NO_SHOW", label: "No show" },
];


const selectContentProps = {
  side: "bottom" as const,
  sideOffset: 4,
  avoidCollisions: false,
  position: "popper" as const,
  align: "start" as const,
  className: "font-display max-h-[280px] w-[var(--radix-select-trigger-width)]",
};

export function ReservasFilters({
  properties,
}: {
  properties: Property[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [recinto, setRecinto] = useState(
    () => (typeof searchParams.get("recinto") === "string" ? searchParams.get("recinto")! : ALL_RECINTOS)
  );
  const [status, setStatus] = useState(
    () => (typeof searchParams.get("status") === "string" ? searchParams.get("status")! : ALL_STATUS)
  );
  const [dateFrom, setDateFrom] = useState(
    () => searchParams.get("dateFrom") ?? ""
  );
  const [dateTo, setDateTo] = useState(
    () => searchParams.get("dateTo") ?? ""
  );

  const applyFilters = useCallback(() => {
    const params = new URLSearchParams();
    if (recinto && recinto !== ALL_RECINTOS) params.set("recinto", recinto);
    if (status && status !== ALL_STATUS) params.set("status", status);
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);
    const q = params.toString();
    router.push(q ? `/admin/reservas?${q}` : "/admin/reservas");
  }, [router, recinto, status, dateFrom, dateTo]);

  const clearFilters = useCallback(() => {
    setRecinto(ALL_RECINTOS);
    setStatus(ALL_STATUS);
    setDateFrom("");
    setDateTo("");
    router.push("/admin/reservas");
  }, [router]);

  return (
    <div className="font-display flex flex-wrap items-end gap-4 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 dark:shadow-none">
      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Recinto
        </label>
        <Select value={recinto} onValueChange={setRecinto}>
          <SelectTrigger className="h-10 min-w-[200px] font-display">
            <SelectValue placeholder="Todos los recintos" />
          </SelectTrigger>
          <SelectContent {...selectContentProps}>
            <SelectItem value={ALL_RECINTOS}>Todos los recintos</SelectItem>
            {properties.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Estado
        </label>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="h-10 min-w-[200px] font-display">
            <SelectValue placeholder="Todos los estados" />
          </SelectTrigger>
          <SelectContent {...selectContentProps}>
            {STATUS_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <DatePickerField
        label="Check-in desde"
        value={dateFrom}
        onChange={setDateFrom}
        placeholder="dd-mm-aaaa"
      />
      <DatePickerField
        label="Check-in hasta"
        value={dateTo}
        onChange={setDateTo}
        placeholder="dd-mm-aaaa"
      />
      <Button
        type="button"
        variant="secondary"
        size="default"
        className="h-10 gap-2 font-semibold"
        onClick={applyFilters}
      >
        <Filter className="size-4" />
        Filtrar
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="default"
        className="h-10 gap-2 text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        onClick={clearFilters}
      >
        <X className="size-4" />
        Limpiar filtros
      </Button>
    </div>
  );
}

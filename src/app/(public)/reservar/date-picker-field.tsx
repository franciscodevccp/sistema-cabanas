"use client";

import * as React from "react";
import { format } from "date-fns";
import { es as esDateFns } from "date-fns/locale";
import { es } from "react-day-picker/locale";
import { Calendar as CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type DatePickerFieldProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  id?: string;
  label: string;
  className?: string;
  /** Fechas deshabilitadas (ej. antes de hoy o antes del check-in). */
  disabled?: React.ComponentProps<typeof Calendar>["disabled"];
};

export function DatePickerField({
  value,
  onChange,
  placeholder = "dd-mm-aaaa",
  id,
  label,
  className,
  disabled,
}: DatePickerFieldProps) {
  const date = value ? new Date(value + "T12:00:00") : undefined;
  const [open, setOpen] = React.useState(false);

  const handleSelect = (d: Date | undefined) => {
    if (!d) return;
    onChange(format(d, "yyyy-MM-dd"));
    setOpen(false);
  };

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label
        htmlFor={id}
        className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
      >
        {label}
      </label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            variant="outline"
            className={cn(
              "h-11 w-full justify-start text-left font-normal",
              !date && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 size-4 shrink-0 text-zinc-500" />
            {date ? format(date, "d MMM yyyy", { locale: esDateFns }) : placeholder}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start" side="bottom">
          <Calendar
            mode="single"
            selected={date}
            onSelect={handleSelect}
            locale={es}
            disabled={disabled}
            initialFocus
          />
          <div className="flex justify-end gap-2 border-t border-zinc-200 p-2 dark:border-zinc-800">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
            >
              Borrar
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                const today = new Date();
                today.setHours(12, 0, 0, 0);
                handleSelect(today);
              }}
            >
              Hoy
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

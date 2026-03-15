"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export function HuespedesSearch({ defaultValue = "" }: { defaultValue?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [q, setQ] = useState(() => searchParams.get("q") ?? defaultValue);

  const handleSearch = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const value = q.trim();
      const params = new URLSearchParams();
      if (value) params.set("q", value);
      router.push(params.toString() ? `/admin/huespedes?${params.toString()}` : "/admin/huespedes");
    },
    [router, q]
  );

  return (
    <form
      onSubmit={handleSearch}
      className="font-display flex flex-wrap items-end gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80"
    >
      <div className="flex flex-1 flex-col gap-2 min-w-[200px]">
        <label
          htmlFor="huespedes-q"
          className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
        >
          Buscar por nombre, email o teléfono
        </label>
        <Input
          id="huespedes-q"
          type="search"
          placeholder="Ej. Juan, juan@mail.com..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="h-10 font-display"
        />
      </div>
      <Button type="submit" variant="secondary" size="default" className="h-10 gap-2">
        <Search className="size-4" />
        Buscar
      </Button>
    </form>
  );
}

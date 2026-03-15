"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  useSidebar,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  CalendarCheck,
  CalendarX,
  Home,
  LayoutDashboardIcon,
  LogOut,
  Menu,
  CreditCard,
  Tag,
  Tent,
  Users,
} from "lucide-react";

function SidebarCloseOnNavigate() {
  const pathname = usePathname();
  const { setOpenMobile, isMobile } = useSidebar();
  const prevPathname = useRef(pathname);

  useEffect(() => {
    if (prevPathname.current !== pathname) {
      prevPathname.current = pathname;
      if (isMobile) setOpenMobile(false);
    }
  }, [pathname, isMobile, setOpenMobile]);

  return null;
}

type AdminShellProps = {
  children: React.ReactNode;
  user: { name?: string | null; email?: string | null };
  signOutAction: () => Promise<void>;
};

function SidebarToggle() {
  const { toggleSidebar } = useSidebar();
  return (
    <Button
      variant="ghost"
      size="icon"
      className="-ml-1"
      onClick={toggleSidebar}
      aria-label="Abrir o cerrar menú"
    >
      <Menu className="size-5" />
    </Button>
  );
}

export function AdminShell({ children, user, signOutAction }: AdminShellProps) {
  const pathname = usePathname();

  return (
    <SidebarProvider>
      <SidebarCloseOnNavigate />
      <Sidebar side="left" collapsible="offcanvas" className="font-display border-r border-sidebar-border">
        <SidebarHeader className="border-b border-sidebar-border py-4">
          <div className="flex items-center gap-2 px-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
              <Tent className="size-5" />
            </div>
            <span className="text-base font-bold tracking-tight text-sidebar-foreground group-data-[collapsible=icon]:hidden">
              Domos El Tabo
            </span>
          </div>
        </SidebarHeader>
        <SidebarContent className="px-2 py-3">
          <SidebarGroup>
            <SidebarGroupLabel className="text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/60 group-data-[collapsible=icon]:hidden">
              Navegación
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === "/admin" || pathname === "/admin/"}
                    tooltip="Dashboard"
                    className="rounded-lg"
                  >
                    <Link href="/admin">
                      <LayoutDashboardIcon className="size-[1.125rem]" />
                      <span>Dashboard</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname.startsWith("/admin/reservas")}
                    tooltip="Reservas"
                    className="rounded-lg"
                  >
                    <Link href="/admin/reservas">
                      <CalendarCheck className="size-[1.125rem]" />
                      <span>Reservas</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname.startsWith("/admin/alojamientos")}
                    tooltip="Alojamientos"
                    className="rounded-lg"
                  >
                    <Link href="/admin/alojamientos">
                      <Home className="size-[1.125rem]" />
                      <span>Alojamientos</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname.startsWith("/admin/huespedes")}
                    tooltip="Huéspedes"
                    className="rounded-lg"
                  >
                    <Link href="/admin/huespedes">
                      <Users className="size-[1.125rem]" />
                      <span>Huéspedes</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname.startsWith("/admin/pagos")}
                    tooltip="Pagos"
                    className="rounded-lg"
                  >
                    <Link href="/admin/pagos">
                      <CreditCard className="size-[1.125rem]" />
                      <span>Pagos</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname.startsWith("/admin/precios")}
                    tooltip="Precios"
                    className="rounded-lg"
                  >
                    <Link href="/admin/precios">
                      <Tag className="size-[1.125rem]" />
                      <span>Precios</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname.startsWith("/admin/fechas-bloqueadas")}
                    tooltip="Fechas bloqueadas"
                    className="rounded-lg"
                  >
                    <Link href="/admin/fechas-bloqueadas">
                      <CalendarX className="size-[1.125rem]" />
                      <span>Fechas bloqueadas</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="border-t border-sidebar-border p-3">
          <div className="flex items-center gap-3 rounded-lg bg-sidebar-accent/50 px-3 py-2.5 group-data-[collapsible=icon]:hidden">
            <Avatar className="size-9 border-2 border-sidebar-border">
              <AvatarFallback className="bg-sidebar-primary text-xs font-semibold text-sidebar-primary-foreground">
                {(user.name ?? user.email ?? "A").slice(0, 1).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-sidebar-foreground">
                {user.name ?? "Admin"}
              </p>
              <p className="truncate text-xs text-sidebar-foreground/70">
                {user.email}
              </p>
            </div>
          </div>
          <form action={signOutAction} className="mt-2 group-data-[collapsible=icon]:hidden">
            <Button
              type="submit"
              variant="ghost"
              size="sm"
              className="w-full justify-start gap-2 rounded-lg text-sidebar-foreground/90 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <LogOut className="size-4" />
              Cerrar sesión
            </Button>
          </form>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-zinc-200 bg-white px-4 dark:border-zinc-800 dark:bg-zinc-900">
          <SidebarToggle />
        </header>
        <div className="flex-1 overflow-auto p-4 font-display">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}

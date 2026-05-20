"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Bell,
  CalendarDays,
  CreditCard,
  History,
  Home,
  LayoutTemplate,
  LineChart,
  LogOut,
  Menu,
  MessageSquare,
  MoreHorizontal,
  Settings,
  Stethoscope,
  User,
  Users,
  Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { DashboardNavIconName, DashboardNavItem } from "@/lib/dashboard/nav";
import { getRoleRedirectPath } from "@/lib/auth/redirects";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button, buttonVariants } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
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
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { GlobalSearchCommand } from "@/components/dashboard/GlobalSearchCommand";

const NAV_ICON: Record<DashboardNavIconName, LucideIcon> = {
  home: Home,
  stethoscope: Stethoscope,
  users: Users,
  calendar: CalendarDays,
  wrench: Wrench,
  chart: LineChart,
  layout: LayoutTemplate,
  "credit-card": CreditCard,
  settings: Settings,
  history: History,
  bell: Bell,
  more: MoreHorizontal,
};

type Props = {
  children: React.ReactNode;
  email: string | null | undefined;
  role: string;
  navItems: DashboardNavItem[];
  homeHref: string;
  unreadNotifications: number;
};

function pathActive(pathname: string, href: string) {
  if (href === "/dashboard/clinic" || href === "/dashboard/doctor") {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function MobileBottomBar({ tabs }: { tabs: DashboardNavItem[] }) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  return (
    <nav
      className="bg-background fixed right-0 bottom-0 left-0 z-40 flex border-t md:hidden"
      aria-label="Primary mobile"
    >
      {tabs.map((item) => {
        const Icon = NAV_ICON[item.icon];
        const active = pathActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-1 flex-col items-center gap-1 py-2 text-xs font-medium",
              active ? "text-primary" : "text-muted-foreground",
            )}
          >
            <Icon className="size-5" />
            <span className="max-w-[4.5rem] truncate">{item.label}</span>
          </Link>
        );
      })}
      <button
        type="button"
        className="text-muted-foreground flex flex-1 flex-col items-center gap-1 py-2 text-xs font-medium"
        onClick={() => setOpenMobile(true)}
      >
        <Menu className="size-5" />
        More
      </button>
    </nav>
  );
}

export function DashboardLayoutClient({
  children,
  email,
  role,
  navItems,
  homeHref,
  unreadNotifications: _unread,
}: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const tabs = navItems
    .filter((i) => i.mobilePriority !== undefined)
    .sort((a, b) => (a.mobilePriority ?? 0) - (b.mobilePriority ?? 0));

  const settingsHref =
    role === "clinic_admin" || role === "super_admin"
      ? "/dashboard/clinic/settings"
      : "/dashboard/doctor/settings";

  return (
    <SidebarProvider defaultOpen>
      <Sidebar variant="inset" collapsible="icon">
        <SidebarHeader className="border-b border-sidebar-border">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" render={<Link href={homeHref} />} tooltip="Dashboard home">
                <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center overflow-hidden rounded-lg">
                  <Image
                    src="/images/clintra-logo-no-bg.png"
                    alt=""
                    width={32}
                    height={32}
                    className="size-8 object-contain"
                  />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="font-display truncate font-bold">Clintra</span>
                  <span className="text-sidebar-foreground/80 truncate text-xs">Care workspace</span>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Menu</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {navItems.map((item) => {
                  const Icon = NAV_ICON[item.icon];
                  const active = pathActive(pathname, item.href);
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        isActive={active}
                        tooltip={item.label}
                        render={<Link href={item.href} />}
                      >
                        <Icon />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="border-t border-sidebar-border">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={() => signOut({ callbackUrl: "/login" })}>
                <LogOut />
                <span>Log out</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header className="bg-background sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b px-2 md:px-4">
          <SidebarTrigger className="-ml-1" />
          <div className="text-muted-foreground hidden text-sm font-medium md:block">Dashboard</div>
          <div className="ml-auto flex flex-1 items-center justify-end gap-2 md:ml-0 md:flex-1 md:justify-center">
            <GlobalSearchCommand />
          </div>
          <Badge variant="secondary" className="hidden shrink-0 gap-1 md:inline-flex">
            <MessageSquare className="size-3" />
            Trial
          </Badge>
          <Link
            href="/dashboard/notifications"
            className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), "relative md:hidden")}
            aria-label="Notifications"
          >
            <Bell className="size-4" />
            {_unread > 0 ? (
              <span className="bg-primary text-primary-foreground absolute top-1 right-1 flex size-3.5 items-center justify-center rounded-full text-[9px] font-bold">
                {_unread > 9 ? "+" : _unread}
              </span>
            ) : null}
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), "rounded-full outline-none")}>
              <Avatar className="size-8">
                <AvatarFallback className="text-xs">{(email ?? "?").slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuGroup>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium">Account</p>
                    <p className="text-muted-foreground text-xs truncate">{email}</p>
                    <Badge variant="outline" className="w-fit text-xs capitalize">
                      {role.replace(/_/g, " ")}
                    </Badge>
                  </div>
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem onClick={() => router.push(settingsHref)}>
                  <CreditCard className="size-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push(getRoleRedirectPath(role))}>
                  <User className="size-4" />
                  Overview
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem variant="destructive" onClick={() => signOut({ callbackUrl: "/login" })}>
                  <LogOut className="size-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pb-20 md:p-6 md:pb-6">{children}</div>
      </SidebarInset>
      {tabs.length > 0 ? <MobileBottomBar tabs={tabs.slice(0, 4)} /> : null}
    </SidebarProvider>
  );
}

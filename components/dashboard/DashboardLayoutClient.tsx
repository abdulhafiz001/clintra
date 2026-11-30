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
import { GlobalSearchCommand } from "@/components/dashboard/GlobalSearchCommand";
import { NotificationBellMenu } from "@/components/dashboard/NotificationBellMenu";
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
  unreadNotifications,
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
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b border-slate-100 bg-white px-3 md:px-5">
          <SidebarTrigger className="-ml-1 rounded-xl hover:bg-slate-50" />
          <div className="hidden font-display text-sm font-bold text-slate-800 md:block">Dashboard</div>
          <div className="ml-auto flex items-center gap-1.5">
            <GlobalSearchCommand />
            <NotificationBellMenu unreadCount={unreadNotifications} />
            <DropdownMenu>
              <DropdownMenuTrigger
                className={cn(
                  buttonVariants({ variant: "ghost", size: "icon-sm" }),
                  "size-10 rounded-xl outline-none hover:bg-slate-50",
                )}
              >
                <Avatar className="size-8">
                  <AvatarFallback className="bg-[#00c9a7]/15 text-xs font-bold text-[#00a893]">
                    {(email ?? "?").slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="font-normal">
                    <p className="text-sm font-semibold text-slate-900">Your account</p>
                    <Badge variant="outline" className="mt-2 w-fit border-[#1a6fd4]/20 bg-[#1a6fd4]/5 text-[10px] font-bold capitalize text-[#1a6fd4]">
                      {role.replace(/_/g, " ")}
                    </Badge>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem onClick={() => router.push(settingsHref)}>
                  <User className="size-4" />
                  Profile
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
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pb-20 md:p-6 md:pb-6">{children}</div>
      </SidebarInset>
      {tabs.length > 0 ? <MobileBottomBar tabs={tabs.slice(0, 4)} /> : null}
    </SidebarProvider>
  );
}

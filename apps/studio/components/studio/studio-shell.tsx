"use client";

import { useEffect, useMemo, useState, useSyncExternalStore, type Dispatch, type ReactNode, type SetStateAction } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  Activity,
  Banknote,
  Bell,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings2,
  Sun,
  X,
} from "lucide-react";
import { Button } from "@nexus/ui/components/ui/button";
import { MyGamingSlotMark } from "@nexus/ui/components/mygamingslot-mark";
import { Input } from "@nexus/ui/components/ui/input";
import { Badge } from "@nexus/ui/components/ui/badge";
import { ScrollArea } from "@nexus/ui/components/ui/scroll-area";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@nexus/ui/components/ui/sheet";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@nexus/ui/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@nexus/ui/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@nexus/ui/components/ui/select";
import { Separator } from "@nexus/ui/components/ui/separator";
import { cn } from "@nexus/ui/lib/utils";
import { MOBILE_MODULES, ORGANIZATIONS, ROLE_LABELS, STUDIO_MODULES, STUDIO_SHORTCUTS, moduleById, moduleHref, type StudioModule, type StudioRole } from "@/lib/studio-data";
import { useStudioStore } from "@/lib/studio-store";

const roleOptions: StudioRole[] = ["owner", "admin", "manager", "receptionist", "cashier"];

function StudioBrand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/studio" title="mygamingslot Studio overview" className="group flex min-w-0 items-center gap-2.5">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-studio-border bg-studio-surface text-studio-fg">
        <MyGamingSlotMark className="size-5" />
      </span>
      {!compact ? (
        <span className="min-w-0">
          <span className="block truncate font-heading text-sm font-semibold tracking-[-0.02em] text-studio-fg">
            mygamingslot<span className="text-studio-lime">.</span> Studio
          </span>
          <span className="block truncate text-xs text-studio-muted">Café desk</span>
        </span>
      ) : (
        <span className="sr-only">mygamingslot Studio overview</span>
      )}
    </Link>
  );
}

function NavigationGroup({
  group,
  items,
  shortcuts,
  pathname,
  collapsed,
  closeMobile,
}: {
  group: string;
  items: StudioModule[];
  shortcuts?: typeof STUDIO_SHORTCUTS;
  pathname: string;
  collapsed?: boolean;
  closeMobile?: () => void;
}) {
  if (!items.length && !shortcuts?.length) return null;
  return (
    <div className="studio-nav-group">
      {!collapsed ? <p className="studio-nav-label">{group}</p> : <Separator className="my-2 bg-studio-border" />}
      <ul className="space-y-0.5">
        {items.map(({ id, label, icon: Icon }) => {
          const href = moduleHref(id);
          const active = id === "overview" ? pathname === "/studio" : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={id}>
              <Link
                href={href}
                onClick={closeMobile}
                title={collapsed ? label : undefined}
                aria-current={active ? "page" : undefined}
                className={cn("studio-nav-item", active && "is-active", collapsed && "is-collapsed")}
              >
                <span className="studio-nav-icon"><Icon size={16} strokeWidth={1.75} /></span>
                {!collapsed ? (
                  <>
                    <span className="min-w-0 flex-1 truncate">{label}</span>
                    {id === "command" ? <span className="studio-live-dot" aria-label="Live" /> : null}
                  </>
                ) : null}
              </Link>
            </li>
          );
        })}
        {shortcuts?.map(({ key, label, href, icon: Icon }) => (
          <li key={key}>
            <Link
              href={href}
              onClick={closeMobile}
              title={collapsed ? label : undefined}
              className={cn("studio-nav-item", collapsed && "is-collapsed")}
            >
              <span className="studio-nav-icon"><Icon size={16} strokeWidth={1.75} /></span>
              {!collapsed ? <span className="min-w-0 flex-1 truncate">{label}</span> : null}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Sidebar({ mobile = false, onNavigate }: { mobile?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const role = useStudioStore((state) => state.role);
  const collapsed = useStudioStore((state) => state.sidebarCollapsed);
  const groups = useMemo(() => {
    const visible = STUDIO_MODULES.filter((module) => module.roles.includes(role));
    const visibleShortcuts = STUDIO_SHORTCUTS.filter((shortcut) => shortcut.roles.includes(role));
    return [...new Set(STUDIO_MODULES.map((item) => item.group))].map((group) => ({
      group,
      items: visible.filter((item) => item.group === group),
      shortcuts: visibleShortcuts.filter((shortcut) => shortcut.group === group),
    }));
  }, [role]);

  return (
    <div className={cn("studio-sidebar-inner", collapsed && !mobile && "is-collapsed")}>
      <div className="flex h-16 items-center justify-between px-4">
        <StudioBrand compact={collapsed && !mobile} />
        {!mobile ? (
          <Button
            variant="ghost"
            size="icon"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => useStudioStore.getState().toggleSidebar()}
            className="studio-icon-button size-8 shrink-0 text-studio-muted hover:text-studio-fg"
          >
            <ChevronLeft size={16} strokeWidth={1.75} className={cn("transition-transform", collapsed && "rotate-180")} />
          </Button>
        ) : null}
      </div>
      <Separator className="bg-studio-border" />
      {mobile ? (
        <div className="space-y-2 border-b border-studio-border p-3">
          <p className="px-1 text-xs font-medium text-studio-muted">Workspace context</p>
          <WorkspaceSelectors mobile />
        </div>
      ) : null}
      <ScrollArea className="studio-sidebar-scroll h-[calc(100dvh-100px)]">
        <nav aria-label="Studio modules" className="space-y-2.5">
          {groups.map(({ group, items, shortcuts }) => (
            <NavigationGroup key={group} group={group} items={items} shortcuts={shortcuts} pathname={pathname} collapsed={collapsed && !mobile} closeMobile={onNavigate} />
          ))}
        </nav>
      </ScrollArea>
      {!mobile ? (
        <div className="mt-auto border-t border-studio-border px-4 py-2">
          {!collapsed ? (
            <p className="text-xs text-studio-dim">Demo workspace · local browser state</p>
          ) : (
            <span className="sr-only">Demo role view</span>
          )}
        </div>
      ) : null}
    </div>
  );
}

function WorkspaceSelectors({ mobile = false }: { mobile?: boolean }) {
  const organizationId = useStudioStore((state) => state.organizationId);
  const outletId = useStudioStore((state) => state.outletId);
  const allOutlets = useStudioStore((state) => state.outlets);
  const setOrganization = useStudioStore((state) => state.setOrganization);
  const setOutlet = useStudioStore((state) => state.setOutlet);
  const org = ORGANIZATIONS.find((item) => item.id === organizationId) ?? ORGANIZATIONS[0];
  const outlets = allOutlets.filter((item) => item.orgId === organizationId);
  const outlet = outlets.find((item) => item.id === outletId) ?? outlets[0];

  return (
    <div className={mobile ? "flex flex-col gap-2" : "flex min-w-0 items-center gap-2"}>
      <Select value={organizationId} onValueChange={(value) => value && setOrganization(value)}>
        <SelectTrigger
          aria-label="Switch organization"
          className={
            mobile
              ? "studio-select-trigger flex w-full border-studio-border bg-studio-panel text-studio-fg"
              : "studio-select-trigger hidden w-[196px] shrink-0 border-studio-border bg-studio-surface text-studio-fg md:flex"
          }
        >
          <span className="grid size-5 shrink-0 place-items-center rounded bg-studio-raised font-mono text-xs font-semibold text-studio-lime">
            {org.initials}
          </span>
          <span className="min-w-0 flex-1 truncate text-left"><SelectValue>{org.name}</SelectValue></span>
        </SelectTrigger>
        <SelectContent className="studio-popover w-[240px]">
          {ORGANIZATIONS.map((item) => (
            <SelectItem key={item.id} value={item.id}>
              {item.name}
              <span className="ml-2 text-xs text-studio-muted">{item.plan}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={outletId} onValueChange={(value) => value && setOutlet(value)}>
        <SelectTrigger
          aria-label="Switch outlet"
          className={
            mobile
              ? "studio-select-trigger w-full border-studio-border bg-studio-panel text-studio-fg"
              : "studio-select-trigger w-[176px] shrink-0 border-studio-border bg-studio-surface text-studio-fg"
          }
        >
          <span className="size-1.5 shrink-0 rounded-full bg-studio-success" />
          <span className="min-w-0 flex-1 truncate text-left"><SelectValue>{outlet.name}</SelectValue></span>
        </SelectTrigger>
        <SelectContent className="studio-popover min-w-[220px]">
          {outlets.map((item) => (
            <SelectItem key={item.id} value={item.id}>
              {item.name}
              <span className="ml-2 text-xs text-studio-muted">{item.city}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <span className="hidden shrink-0 whitespace-nowrap rounded-md border border-studio-border bg-studio-surface px-2 py-1 font-mono text-xs text-studio-muted xl:inline-flex">
        {outlet.code}
      </span>
    </div>
  );
}

function ToastRail() {
  const toast = useStudioStore((state) => state.toast);
  return (
    <AnimatePresence>
      {toast ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 6 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          role="status"
          aria-live="polite"
          className="studio-toast"
        >
          <span className="studio-toast-dot" />
          {toast}
          <button type="button" aria-label="Dismiss notification" className="ml-2 rounded p-1 text-studio-muted hover:text-studio-fg" onClick={() => useStudioStore.getState().setToast(null)}>
            <X size={14} strokeWidth={1.75} />
          </button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function GlobalSearch({ open, setOpen }: { open: boolean; setOpen: Dispatch<SetStateAction<boolean>> }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const role = useStudioStore((state) => state.role);
  const modules = STUDIO_MODULES.filter((item) => item.roles.includes(role));
  const filtered = modules.filter((item) => `${item.label} ${item.description} ${item.group}`.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 8);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((current) => !current);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setOpen]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="studio-dialog max-w-[580px] gap-0 overflow-hidden p-0">
        <DialogHeader className="sr-only"><DialogTitle>Search Studio</DialogTitle><DialogDescription>Search modules and jump to a workspace page.</DialogDescription></DialogHeader>
        <div className="flex items-center gap-3 border-b border-studio-border px-4">
          <Search size={16} strokeWidth={1.75} className="text-studio-muted" />
          <Input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search modules" aria-label="Search Studio" className="h-14 border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0" />
          <kbd className="hidden rounded border border-studio-border px-1.5 py-0.5 font-mono text-xs text-studio-muted sm:block">ESC</kbd>
        </div>
        <div className="p-2">
          <p className="px-2.5 py-1.5 text-xs font-medium text-studio-muted">Workspace</p>
          {filtered.length ? filtered.map(({ id, label, group, icon: Icon }) => (
            <button key={id} type="button" onClick={() => { router.push(moduleHref(id)); setOpen(false); setQuery(""); }} className="studio-search-result">
              <span className="studio-nav-icon"><Icon size={16} strokeWidth={1.75} /></span>
              <span className="flex-1 text-left text-sm font-medium">{label}</span>
              <span className="text-xs text-studio-muted">{group}</span>
            </button>
          )) : <div className="p-6 text-center text-sm text-studio-muted">No matching pages</div>}
        </div>
        <div className="flex items-center justify-between border-t border-studio-border bg-studio-panel px-4 py-2 text-xs text-studio-muted">
          <span><kbd className="rounded border border-studio-border px-1.5 py-0.5 font-mono">↑↓</kbd> Navigate</span>
          <span><kbd className="rounded border border-studio-border px-1.5 py-0.5 font-mono">↵</kbd> Open module</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function NotificationsMenu() {
  const notifications = useStudioStore((state) => state.notifications);
  const [open, setOpen] = useState(false);
  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={`${notifications} notifications`} className="studio-icon-button relative size-9" />}>
        <Bell size={16} strokeWidth={1.75} />{notifications > 0 ? <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-studio-lime" /> : null}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="studio-popover w-[min(340px,calc(100vw-24px))] p-2">
        <div role="group" aria-label="Activity notifications" className="flex items-center justify-between px-2 py-2 font-heading text-sm font-semibold"><span>Activity</span><Badge className="studio-badge studio-badge-lime">{notifications} new</Badge></div>
        <DropdownMenuSeparator className="bg-studio-border" />
        <div className="space-y-1 py-1">
          <div className="flex gap-3 rounded-lg p-2.5"><span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md bg-studio-raised text-studio-lime"><Activity size={14} strokeWidth={1.75} /></span><span><strong className="block text-xs font-semibold text-studio-fg">Occupancy is above 80%</strong><span className="mt-1 block text-xs text-studio-muted">Bandra Arena · 8 minutes ago</span></span></div>
          <div className="flex gap-3 rounded-lg p-2.5"><span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md bg-studio-raised text-studio-violet"><CalendarDays size={14} strokeWidth={1.75} /></span><span><strong className="block text-xs font-semibold text-studio-fg">Three reservations need check-in</strong><span className="mt-1 block text-xs text-studio-muted">Upcoming in the next hour</span></span></div>
          <div className="flex gap-3 rounded-lg p-2.5"><span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md bg-studio-raised text-studio-warning"><Banknote size={14} strokeWidth={1.75} /></span><span><strong className="block text-xs font-semibold text-studio-fg">Day-end close is pending</strong><span className="mt-1 block text-xs text-studio-muted">Current shift · Bandra Arena</span></span></div>
        </div>
        <DropdownMenuSeparator className="bg-studio-border" />
        <DropdownMenuItem onClick={() => { useStudioStore.setState({ notifications: 0, toast: "Notifications marked as read." }); setOpen(false); }} className="justify-center text-xs text-studio-lime">Mark all as read</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function AccountMenu() {
  const role = useStudioStore((state) => state.role);
  const setRole = useStudioStore((state) => state.setRole);
  const customerOrigin = process.env.NEXT_PUBLIC_CUSTOMER_ORIGIN ?? "http://127.0.0.1:3000";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" className="studio-account-trigger h-9 gap-2 rounded-lg px-2" />}>
        <span className="grid size-7 place-items-center rounded-md border border-studio-border bg-studio-raised font-heading text-xs font-semibold text-studio-fg">AM</span>
        <span className="hidden text-left xl:block"><span className="block max-w-28 truncate text-xs font-semibold text-studio-fg">Aarav Mehta</span><span className="block max-w-28 truncate text-xs capitalize text-studio-muted">{role}</span></span>
        <ChevronDown size={14} strokeWidth={1.75} className="hidden text-studio-muted xl:block" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="studio-popover w-64 p-2">
        <div role="group" aria-label="Workspace account" className="px-2 py-2"><span className="block text-sm font-semibold text-studio-fg">Aarav Mehta</span><span className="mt-0.5 block text-xs text-studio-muted">Workspace role preview</span></div>
        <DropdownMenuSeparator className="bg-studio-border" />
        <p className="px-2 pb-1 pt-2 text-xs font-medium text-studio-muted">Switch demo role</p>
        {roleOptions.map((item) => (
          <DropdownMenuItem key={item} onClick={() => setRole(item)} className={cn("justify-between text-xs", role === item && "text-studio-lime")}>
            <span>{ROLE_LABELS[item]}</span>{role === item ? <span className="size-1.5 rounded-full bg-studio-lime" /> : null}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator className="bg-studio-border" />
        <DropdownMenuItem render={<Link href="/studio/settings" />} className="gap-2 text-xs"><Settings2 size={14} strokeWidth={1.75} /> Café settings</DropdownMenuItem>
        <DropdownMenuItem render={<Link href={customerOrigin} />} className="gap-2 text-xs"><LogOut size={14} strokeWidth={1.75} /> Customer app</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function HeaderActions({ onSearch }: { onSearch: () => void }) {
  const theme = useStudioStore((state) => state.theme);
  const toggleTheme = useStudioStore((state) => state.toggleTheme);
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <Button variant="ghost" size="icon" aria-label="Search Studio" onClick={onSearch} className="studio-icon-button size-9 md:hidden"><Search size={16} strokeWidth={1.75} /></Button>
      <Button variant="ghost" title="Search Studio (⌘K)" onClick={onSearch} className="studio-icon-button hidden h-9 gap-2 px-2.5 md:flex"><Search size={15} strokeWidth={1.75} /><span className="text-xs text-studio-muted">Search<span className="sr-only"> Studio</span></span><kbd aria-hidden="true" className="ml-1 rounded border border-studio-border px-1.5 py-0.5 font-mono text-xs text-studio-muted">⌘K</kbd></Button>
      <Button variant="ghost" size="icon" aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`} onClick={toggleTheme} className="studio-icon-button size-9">{theme === "dark" ? <Sun size={16} strokeWidth={1.75} /> : <Moon size={16} strokeWidth={1.75} />}</Button>
      <NotificationsMenu />
      <AccountMenu />
    </div>
  );
}

function MobileNavigation() {
  const pathname = usePathname();
  const role = useStudioStore((state) => state.role);
  const modules = MOBILE_MODULES.map((id) => moduleById(id)!).filter((module) => module.roles.includes(role));
  const labelMap: Record<string, string> = {
    overview: "Today",
    command: "Live",
    bookings: "Bookings",
    pos: "Counter",
    finance: "Money",
  };
  return (
    <nav aria-label="Quick Studio navigation" className="studio-mobile-nav">
      <ul className="mx-auto grid max-w-lg gap-1 px-2" style={{ gridTemplateColumns: `repeat(${modules.length}, minmax(0, 1fr))` }}>
        {modules.map((module) => {
          const id = module.id;
          const active = id === "overview" ? pathname === "/studio" : pathname.startsWith(moduleHref(id));
          const Icon = module.icon;
          return (
            <li key={id}>
              <Link href={moduleHref(id)} aria-current={active ? "page" : undefined} className={cn("studio-mobile-nav-item", active && "is-active")}>
                <Icon size={16} strokeWidth={1.75} />
                <span>{labelMap[id] ?? module.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

const subscribeStudioOnline = (callback: () => void) => {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
};

export function StudioShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isOnline = useSyncExternalStore(subscribeStudioOnline, () => navigator.onLine, () => true);
  const collapsed = useStudioStore((state) => state.sidebarCollapsed);
  const theme = useStudioStore((state) => state.theme);
  const organizationId = useStudioStore((state) => state.organizationId);
  const outletId = useStudioStore((state) => state.outletId);
  const currentDateIso = useStudioStore((state) => state.currentDateIso);
  const outlets = useStudioStore((state) => state.outlets);
  const role = useStudioStore((state) => state.role);
  const activeModule = pathname === "/studio" ? moduleById("overview") : moduleById(pathname.split("/")[2] ?? "");

  useEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: "instant" }); }, [pathname]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="studio-root" data-theme={theme}>
        <a href="#studio-main" className="studio-skip-link">Skip to workspace</a>
        <aside className={cn("studio-sidebar", collapsed && "is-collapsed")}>
          <Sidebar />
        </aside>
        <div className={cn("studio-main-column", collapsed && "sidebar-collapsed")}>
          <header className="studio-topbar">
            <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger render={<Button variant="ghost" size="icon" aria-label="Open Studio navigation" className="studio-mobile-menu-trigger"><Menu size={18} strokeWidth={1.75} /></Button>} />
                <SheetContent side="left" className="studio-sheet w-[min(300px,88vw)] border-r border-studio-border bg-studio-bg p-0 text-studio-fg">
                  <SheetHeader className="sr-only"><SheetTitle>Studio modules</SheetTitle><SheetDescription>Navigate through all mygamingslot Studio workspaces.</SheetDescription></SheetHeader>
                  <Sidebar mobile onNavigate={() => setMobileMenuOpen(false)} />
                </SheetContent>
              </Sheet>
              <div className="hidden min-w-0 sm:block"><WorkspaceSelectors /></div>
              <div className="min-w-0 flex-1 sm:hidden">
                <Select value={outletId} onValueChange={(value) => value && useStudioStore.getState().setOutlet(value)}>
                  <SelectTrigger aria-label="Switch outlet" className="studio-select-trigger h-9 w-full border-transparent bg-transparent px-1 text-sm font-semibold">
                    <span className="size-1.5 rounded-full bg-studio-success" />
                    <SelectValue>{outlets.find((item) => item.id === outletId)?.name}</SelectValue>
                  </SelectTrigger>
                  <SelectContent className="studio-popover">{outlets.filter((item) => item.orgId === organizationId).map((item) => <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <HeaderActions onSearch={() => setSearchOpen(true)} />
          </header>
          <div className="studio-context-bar">
            <div className="flex min-w-0 items-center gap-2 text-xs text-studio-muted">
              <span className="hidden md:inline">mygamingslot Studio</span>
              <ChevronDown size={12} className="hidden rotate-[-90deg] md:inline" />
              <span className="truncate font-medium text-studio-fg">{activeModule?.label ?? "Workspace"}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="studio-role-preview">
                <span className="size-1.5 rounded-full bg-studio-violet" />
                {ROLE_LABELS[role]} <span className="hidden sm:inline">· demo</span>
              </span>
              <span className="font-mono text-xs text-studio-muted">
                {new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "2-digit", month: "short" }).format(new Date(currentDateIso))}
              </span>
            </div>
          </div>
          <main id="studio-main" className="studio-content">
            {!isOnline ? (
              <div role="status" aria-live="polite" className="mb-4 flex items-center justify-between gap-2 rounded-lg border border-studio-warning/40 bg-studio-warning/10 px-3.5 py-2 text-xs text-studio-fg">
                <span>Network connection lost. Floor edits remain saved in local workspace state.</span>
                <span className="font-mono text-xs text-studio-warning">Offline</span>
              </div>
            ) : null}
            <div key={pathname} className="min-w-0">
              {children}
            </div>
          </main>
        </div>
        <MobileNavigation />
        <GlobalSearch open={searchOpen} setOpen={setSearchOpen} />
        <ToastRail />
      </div>
    </MotionConfig>
  );
}

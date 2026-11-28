"use client";

import { useState, type ReactNode } from "react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { ArrowDown, ArrowDownUp, ArrowUp, ChevronLeft, ChevronRight, Search, TriangleAlert } from "lucide-react";
import { Card } from "@nexus/ui/components/ui/card";
import { Input } from "@nexus/ui/components/ui/input";
import { Button } from "@nexus/ui/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@nexus/ui/components/ui/table";
import { cn } from "@nexus/ui/lib/utils";
import { formatINR, type StationStatus } from "@/lib/studio-data";

export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
  compact = false,
}: {
  title: string;
  description?: string;
  eyebrow?: string;
  actions?: ReactNode;
  compact?: boolean;
}) {
  return (
    <div className={cn("mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end", compact ? "mb-4" : "mb-6")}>
      <div className="min-w-0">
        {eyebrow ? <p className="mb-2 flex items-center gap-2 text-[9px] font-bold uppercase tracking-[.2em] text-studio-lime"><span className="h-px w-5 bg-studio-lime/70" />{eyebrow}</p> : null}
        <h1 className="font-heading text-[23px] font-bold tracking-[-.03em] text-studio-fg sm:text-[28px]">{title}</h1>
        {description ? <p className="mt-1.5 max-w-2xl text-xs leading-5 text-studio-muted sm:text-sm">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function SectionTitle({ title, detail, action }: { title: string; detail?: string; action?: ReactNode }) {
  return <div className="mb-3 flex items-end justify-between gap-3"><div><h2 className="font-heading text-sm font-bold text-studio-fg sm:text-base">{title}</h2>{detail ? <p className="mt-1 text-[10px] leading-4 text-studio-muted sm:text-xs">{detail}</p> : null}</div>{action}</div>;
}

export function Panel({ children, className, padding = true }: { children: ReactNode; className?: string; padding?: boolean }) {
  return <Card className={cn("studio-card", padding && "p-4 sm:p-5", className)}>{children}</Card>;
}

export function MetricCard({
  label,
  value,
  detail,
  change,
  icon: Icon,
  accent = "lime",
}: {
  label: string;
  value: string;
  detail: string;
  change?: string;
  icon: React.ComponentType<{ size?: number; className?: string; strokeWidth?: number }>;
  accent?: "lime" | "violet" | "cyan" | "warning";
}) {
  const tone = { lime: "text-studio-lime bg-studio-lime/10", violet: "text-studio-violet bg-studio-violet/10", cyan: "text-studio-cyan bg-studio-cyan/10", warning: "text-studio-warning bg-studio-warning/10" }[accent];
  return (
    <Panel className="min-h-[126px] justify-between gap-3 p-4 sm:min-h-[138px] sm:p-5">
      <div className="flex items-start justify-between gap-2"><p className="text-[10px] font-semibold text-studio-muted sm:text-xs">{label}</p><span className={cn("grid size-8 place-items-center rounded-lg", tone)}><Icon size={15} /></span></div>
      <div className="flex items-end justify-between gap-2"><div className="min-w-0"><p className="font-heading text-[22px] font-bold leading-none tracking-tight text-studio-fg sm:text-[26px]">{value}</p><p className="mt-2 truncate text-[9px] text-studio-muted sm:text-[10px]">{detail}</p></div>{change ? <span className="rounded-md bg-studio-lime/10 px-1.5 py-1 text-[9px] font-bold text-studio-lime">{change}</span> : null}</div>
    </Panel>
  );
}

export function StatusPill({ status, label }: { status: StationStatus | string; label?: string }) {
  const normalized = status.toLowerCase().replaceAll("_", "-");
  const tone = normalized === "active" || normalized === "settled" || normalized === "confirmed" || normalized === "arrived" || normalized === "available" ? "studio-badge-lime"
    : normalized === "paused" || normalized === "pending" || normalized === "invited" || normalized === "reserved" ? "studio-badge-violet"
      : normalized === "maintenance" || normalized === "warning" ? "studio-badge-warning"
        : normalized === "cancelled" || normalized === "suspended" || normalized === "reversed" ? "studio-badge-danger" : "studio-badge-cyan";
  return <span className={cn("studio-badge", tone)}><span className="size-1.5 rounded-full bg-current" />{label ?? (status in STATUS_LABELS ? STATUS_LABELS[status as StationStatus] : status)}</span>;
}

const STATUS_LABELS: Record<StationStatus, string> = {
  active: "Active", available: "Available", paused: "Paused", reserved: "Reserved", maintenance: "Maintenance",
};

export function DataTable<TData>({
  data,
  columns,
  searchPlaceholder = "Search records…",
  toolbar,
  emptyTitle = "No matching records",
  emptyDescription = "Try adjusting your filters or search terms.",
  pageSize = 8,
}: {
  data: TData[];
  columns: ColumnDef<TData, unknown>[];
  searchPlaceholder?: string;
  toolbar?: ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  pageSize?: number;
}) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize } },
  });
  const rows = table.getRowModel().rows;

  return (
    <div className="min-w-0">
      <div className="flex flex-col gap-2 border-b border-studio-border p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative min-w-0 flex-1 sm:max-w-xs"><Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-studio-muted" /><Input value={globalFilter} onChange={(event) => setGlobalFilter(event.target.value)} placeholder={searchPlaceholder} aria-label={searchPlaceholder} className="studio-input h-9 rounded-lg pl-9 text-xs" /></div>
        {toolbar ? <div className="flex shrink-0 flex-wrap items-center gap-2">{toolbar}</div> : null}
        <span className="hidden text-[10px] text-studio-muted lg:inline">{table.getFilteredRowModel().rows.length} records</span>
      </div>
      <div className="w-full overflow-x-auto">
        <Table className="studio-table min-w-[680px]">
          <TableHeader><TableRow>{table.getHeaderGroups().map((headerGroup) => headerGroup.headers.map((header) => <TableHead key={header.id} className="h-10 px-3 text-[9px] text-studio-muted">{header.isPlaceholder ? null : <button type="button" disabled={!header.column.getCanSort()} onClick={header.column.getToggleSortingHandler()} className={cn("inline-flex items-center gap-1.5 text-left", header.column.getCanSort() && "cursor-pointer hover:text-studio-fg")} aria-label={header.column.getCanSort() ? `Sort by ${String(header.column.columnDef.header)}` : undefined}>{flexRender(header.column.columnDef.header, header.getContext())}{header.column.getCanSort() ? header.column.getIsSorted() === "asc" ? <ArrowUp size={11} /> : header.column.getIsSorted() === "desc" ? <ArrowDown size={11} /> : <ArrowDownUp size={10} className="opacity-35" /> : null}</button>}</TableHead>))}</TableRow></TableHeader>
          <TableBody>
            {rows.length ? rows.map((row) => <TableRow key={row.id}>{row.getVisibleCells().map((cell) => <TableCell key={cell.id} className="px-3 py-3">{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>)}</TableRow>) : <TableRow><TableCell colSpan={columns.length} className="h-44 whitespace-normal"><div className="mx-auto max-w-sm text-center"><span className="mx-auto grid size-9 place-items-center rounded-lg bg-studio-raised text-studio-muted"><TriangleAlert size={16} /></span><p className="mt-3 text-xs font-semibold text-studio-fg">{emptyTitle}</p><p className="mt-1 text-[10px] leading-4 text-studio-muted">{emptyDescription}</p></div></TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-between border-t border-studio-border px-3 py-2.5"><span className="text-[10px] text-studio-muted">Page {table.getState().pagination.pageIndex + 1} of {Math.max(table.getPageCount(), 1)}</span><div className="flex items-center gap-1.5"><Button variant="ghost" size="icon" aria-label="Previous page" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} className="studio-icon-button size-7"><ChevronLeft size={14} /></Button><Button variant="ghost" size="icon" aria-label="Next page" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} className="studio-icon-button size-7"><ChevronRight size={14} /></Button></div></div>
    </div>
  );
}

export function EmptyState({ title, detail, action, icon: Icon = TriangleAlert }: { title: string; detail: string; action?: ReactNode; icon?: React.ComponentType<{ size?: number }> }) {
  return <div className="grid min-h-48 place-items-center rounded-xl border border-dashed border-studio-border bg-studio-panel/40 p-5 text-center"><div><span className="mx-auto grid size-10 place-items-center rounded-xl bg-studio-raised text-studio-muted"><Icon size={17} /></span><p className="mt-3 text-sm font-semibold text-studio-fg">{title}</p><p className="mx-auto mt-1 max-w-xs text-[11px] leading-5 text-studio-muted">{detail}</p>{action ? <div className="mt-4">{action}</div> : null}</div></div>;
}

export function CurrencyText({ amountPaise, compact = false, className }: { amountPaise: number; compact?: boolean; className?: string }) {
  return <span className={className}>{formatINR(amountPaise, compact)}</span>;
}

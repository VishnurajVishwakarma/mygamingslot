"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { ColumnDef } from "@tanstack/react-table";
import { Building2, Check, ChevronRight, CirclePlus, Crown, Mail, MapPin, Plus, ShieldCheck, UserPlus } from "lucide-react";
import { Button } from "@nexus/ui/components/ui/button";
import { Input } from "@nexus/ui/components/ui/input";
import { Label } from "@nexus/ui/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@nexus/ui/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@nexus/ui/components/ui/dialog";
import { PageHeader, SectionTitle, Panel, DataTable, StatusPill, CurrencyText } from "@/components/studio/studio-ui";
import { DEMO_NOW, ORGANIZATIONS, ROLE_LABELS, type Customer, type StaffMember, type StudioRole } from "@/lib/studio-data";
import { useStudioStore } from "@/lib/studio-store";
import { formatINR } from "@/lib/studio-data";
import { cn } from "@nexus/ui/lib/utils";

const customerSchema = z.object({ name: z.string().trim().min(2, "Enter at least two characters."), phone: z.string().trim().min(8, "Enter a valid contact number."), email: z.string().trim().email("Enter a valid email address."), });
type CustomerForm = z.infer<typeof customerSchema>;

function CustomerDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const createCustomer = useStudioStore((state) => state.createCustomer);
  const form = useForm<CustomerForm>({ resolver: zodResolver(customerSchema), defaultValues: { name: "", phone: "", email: "" } });
  function submit(values: CustomerForm) {
    createCustomer(values);
    onOpenChange(false);
    form.reset();
  }
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="studio-dialog max-w-[450px]"><DialogHeader><DialogTitle className="font-heading text-base">Add a customer</DialogTitle><DialogDescription className="text-xs text-studio-muted">Create a customer profile for this outlet&apos;s demo workspace.</DialogDescription></DialogHeader><form onSubmit={form.handleSubmit(submit)} className="space-y-3">{([
    ["name", "Full name", "Aarav Mehta", "text"], ["phone", "Phone number", "+91 98…", "tel"], ["email", "Email address", "player@example.com", "email"],
  ] as const).map(([name, label, placeholder, type]) => <div key={name} className="space-y-1.5"><Label htmlFor={`customer-${name}`} className="text-[10px] text-studio-muted">{label}</Label><Input id={`customer-${name}`} type={type} placeholder={placeholder} {...form.register(name)} className="studio-input h-9 text-xs" />{form.formState.errors[name] ? <p className="text-[9px] text-studio-danger">{form.formState.errors[name]?.message}</p> : null}</div>)}<DialogFooter className="studio-dialog-footer flex-row justify-end gap-2 border-0 bg-transparent p-0"><Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="studio-secondary-button h-9 text-xs">Cancel</Button><Button type="submit" className="studio-primary-button h-9 gap-2 text-xs"><UserPlus size={13} /> Add customer</Button></DialogFooter></form></DialogContent></Dialog>;
}

export function CustomersPage() {
  const customers = useStudioStore((state) => state.customers);
  const bookings = useStudioStore((state) => state.bookings);
  const [open, setOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [segment, setSegment] = useState("all");
  const filtered = customers.filter((customer) => segment === "all" || customer.member.toLowerCase() === segment || (segment === "new" && customer.visits < 5));
  const columns: ColumnDef<Customer, unknown>[] = [
    { accessorKey: "name", header: "Customer", cell: ({ row }) => <button type="button" onClick={() => setSelectedCustomer(row.original)} className="text-left"><span className="block font-semibold hover:text-studio-lime">{row.original.name}</span><span className="mt-0.5 block text-[9px] text-studio-muted">{row.original.email}</span></button> },
    { accessorKey: "phone", header: "Phone", cell: ({ row }) => <span className="font-mono text-[9px] text-studio-muted">{row.original.phone}</span> },
    { accessorKey: "member", header: "Membership", cell: ({ row }) => <StatusPill status={row.original.member === "None" ? "available" : "active"} label={row.original.member === "None" ? "No plan" : `${row.original.member} member`} /> },
    { accessorKey: "visits", header: "Visits", cell: ({ row }) => <span className="font-mono">{row.original.visits}</span> },
    { accessorKey: "spendPaise", header: "Lifetime spend", cell: ({ row }) => <CurrencyText amountPaise={row.original.spendPaise} className="font-semibold" /> },
    { accessorKey: "lastVisit", header: "Last visit", cell: ({ row }) => <span className="text-studio-muted">{new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short" }).format(new Date(row.original.lastVisit))}</span> },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <StatusPill status={row.original.status} /> },
  ];

  return <div><PageHeader title="Customers" description="Know your regulars, welcome new players and keep visit history easy to find." eyebrow="Player relationships" actions={<Button onClick={() => setOpen(true)} className="studio-primary-button h-9 gap-2 text-xs"><Plus size={14} /> Add customer</Button>} />
    <div className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">{[["Total customers", customers.length, "Across this workspace", "text-studio-fg"], ["Gold members", customers.filter((item) => item.member === "Gold").length, "Active paid members", "text-studio-lime"], ["Repeat players", customers.filter((item) => item.visits >= 10).length, "10+ arena visits", "text-studio-violet"], ["Due back today", bookings.filter((item) => new Date(item.startAt).toDateString() === new Date(DEMO_NOW).toDateString() && item.status !== "cancelled").length, "Upcoming reservations", "text-studio-cyan"]].map(([label, value, detail, color]) => <Panel key={String(label)} className="p-3.5"><p className="text-[9px] text-studio-muted">{label}</p><p className={`mt-1.5 font-heading text-xl font-bold ${color}`}>{value}</p><p className="mt-1 text-[9px] text-studio-muted">{detail}</p></Panel>)}</div>
    <Panel padding={false}><Tabs value={segment} onValueChange={setSegment}><div className="flex flex-col gap-2 border-b border-studio-border px-4 pt-3 sm:flex-row sm:items-center sm:justify-between"><SectionTitle title="Customer directory" detail="Use the search field to find a player by name, phone or email." /><TabsList className="studio-tabs"><TabsTrigger value="all">All</TabsTrigger><TabsTrigger value="gold">Gold</TabsTrigger><TabsTrigger value="core">Core</TabsTrigger><TabsTrigger value="none">No plan</TabsTrigger><TabsTrigger value="new">New</TabsTrigger></TabsList></div><TabsContent value={segment} className="mt-0"><DataTable data={filtered} columns={columns} searchPlaceholder="Search name, phone or email…" emptyTitle="No customers in this group" emptyDescription="Choose another customer segment or add a new player." /></TabsContent></Tabs></Panel>
    <CustomerDialog open={open} onOpenChange={setOpen} />
    <CustomerDetail customer={selectedCustomer} onClose={() => setSelectedCustomer(null)} />
  </div>;
}

function CustomerDetail({ customer, onClose }: { customer: Customer | null; onClose: () => void }) {
  const bookings = useStudioStore((state) => state.bookings);
  if (!customer) return null;
  const sessions = bookings.filter((booking) => booking.customer === customer.name).slice(0, 3);
  return <Dialog open={Boolean(customer)} onOpenChange={(open) => !open && onClose()}><DialogContent className="studio-dialog max-w-[480px]"><DialogHeader><DialogTitle className="font-heading text-base">Player profile</DialogTitle><DialogDescription className="text-xs text-studio-muted">Customer view · mock data</DialogDescription></DialogHeader><div className="flex items-center gap-3 rounded-xl border border-studio-border bg-studio-bg p-3"><span className="grid size-10 place-items-center rounded-xl bg-studio-violet/15 font-heading text-sm font-bold text-studio-violet">{customer.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span><div className="min-w-0"><p className="truncate text-sm font-semibold">{customer.name}</p><p className="mt-1 truncate text-[10px] text-studio-muted">{customer.email} · {customer.phone}</p></div><StatusPill status={customer.member === "None" ? "available" : "active"} label={customer.member === "None" ? "No plan" : `${customer.member} member`} /></div><div className="grid grid-cols-3 gap-2"><div className="rounded-lg border border-studio-border p-3"><p className="text-[9px] text-studio-muted">Visits</p><p className="mt-1 font-heading text-lg font-bold">{customer.visits}</p></div><div className="rounded-lg border border-studio-border p-3"><p className="text-[9px] text-studio-muted">Lifetime spend</p><p className="mt-1 font-heading text-sm font-bold">{formatINR(customer.spendPaise)}</p></div><div className="rounded-lg border border-studio-border p-3"><p className="text-[9px] text-studio-muted">Account</p><p className="mt-1 text-xs font-semibold capitalize">{customer.status}</p></div></div><div><SectionTitle title="Recent reservations" detail="Upcoming or recent visits" />{sessions.length ? sessions.map((booking) => <div key={booking.id} className="flex items-center justify-between border-t border-studio-border py-2.5 text-[10px]"><span><span className="block font-semibold">{booking.stationId} · {booking.game}</span><span className="mt-1 block text-[9px] text-studio-muted">{new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short" }).format(new Date(booking.startAt))}</span></span><CurrencyText amountPaise={booking.amountPaise} /></div>) : <p className="rounded-lg border border-dashed border-studio-border p-4 text-center text-[10px] text-studio-muted">No saved bookings for this player.</p>}</div></DialogContent></Dialog>;
}

type Plan = { id: string; name: string; monthlyPaise: number; benefits: string[]; color: "lime" | "violet" | "cyan" };
const DEFAULT_PLANS: Plan[] = [
  { id: "core", name: "Core", monthlyPaise: 59900, benefits: ["5% off sessions", "Member queue", "Birthday reward"], color: "cyan" },
  { id: "gold", name: "Gold", monthlyPaise: 129900, benefits: ["12% off sessions", "2 lounge credits", "Guest pass each month"], color: "lime" },
];
const planSchema = z.object({ name: z.string().trim().min(2, "Plan name must have at least two characters."), monthlyRupees: z.coerce.number().int().min(199, "Memberships must be paid plans starting at ₹199/month."), benefit: z.string().trim().min(3, "Add at least one benefit."), });
type PlanFormInput = z.input<typeof planSchema>;
type PlanForm = z.output<typeof planSchema>;

export function MembershipsPage() {
  const customers = useStudioStore((state) => state.customers);
  const updateCustomer = useStudioStore((state) => state.updateCustomer);
  const setToast = useStudioStore((state) => state.setToast);
  const [plans, setPlans] = useState(DEFAULT_PLANS);
  const [paused, setPaused] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const form = useForm<PlanFormInput, unknown, PlanForm>({ resolver: zodResolver(planSchema), defaultValues: { name: "", monthlyRupees: 799, benefit: "" } });
  const members = customers.filter((customer) => customer.member !== "None");
  const columns: ColumnDef<Customer, unknown>[] = [
    { accessorKey: "name", header: "Member", cell: ({ row }) => <span><span className="block font-semibold">{row.original.name}</span><span className="mt-0.5 block text-[9px] text-studio-muted">{row.original.email}</span></span> },
    { accessorKey: "member", header: "Plan", cell: ({ row }) => <StatusPill status={row.original.member === "Gold" ? "active" : "available"} label={row.original.member} /> },
    { accessorKey: "visits", header: "Visits", cell: ({ row }) => <span>{row.original.visits} visits</span> },
    { accessorKey: "lastVisit", header: "Last activity", cell: ({ row }) => <span className="text-studio-muted">{new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(row.original.lastVisit))}</span> },
    { id: "membership", header: "Subscription", enableSorting: false, cell: ({ row }) => <span className="text-[10px]">{paused.includes(row.original.id) ? <StatusPill status="paused" label="Paused" /> : <StatusPill status="active" label="Active" />}</span> },
    { id: "action", header: "Manage", enableSorting: false, cell: ({ row }) => <div className="flex gap-1"><select aria-label={`Plan for ${row.original.name}`} value={row.original.member} onChange={(event) => updateCustomer(row.original.id, { member: event.target.value as Customer["member"] })} className="studio-native-select h-8 min-w-[88px] px-2 py-1"><option value="Gold">Gold</option><option value="Core">Core</option><option value="None">No plan</option></select><Button variant="ghost" size="xs" onClick={() => setPaused((items) => items.includes(row.original.id) ? items.filter((id) => id !== row.original.id) : [...items, row.original.id])} className="text-studio-muted">{paused.includes(row.original.id) ? "Resume" : "Pause"}</Button></div> },
  ];
  function submit(values: PlanForm) {
    setPlans((current) => [...current, { id: `plan-${Date.now()}`, name: values.name, monthlyPaise: values.monthlyRupees * 100, benefits: [values.benefit], color: "violet" }]);
    setOpen(false);
    form.reset();
    setToast("Paid membership plan created in demo state.");
  }

  return <div><PageHeader title="Memberships" description="Configure paid plans and keep member status visible to the front desk." eyebrow="Member experience" actions={<Button onClick={() => setOpen(true)} className="studio-primary-button h-9 gap-2 text-xs"><Plus size={14} /> Create paid plan</Button>} />
    <div className="mb-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">{plans.map((plan) => <Panel key={plan.id} className={cn("relative min-h-[208px] overflow-hidden p-4", plan.color === "lime" ? "border-studio-lime/30 bg-[radial-gradient(ellipse_at_top_right,rgba(189,121,85,.10),transparent_70%),var(--studio-surface)]" : plan.color === "violet" ? "border-studio-violet/30 bg-[radial-gradient(ellipse_at_top_right,rgba(82,115,122,.12),transparent_70%),var(--studio-surface)]" : "border-studio-cyan/25")}><div className="flex items-start justify-between"><span className={cn("grid size-8 place-items-center rounded-lg", plan.color === "lime" ? "bg-studio-lime/10 text-studio-lime" : plan.color === "violet" ? "bg-studio-violet/10 text-studio-violet" : "bg-studio-cyan/10 text-studio-cyan")}><Crown size={15} /></span><StatusPill status="active" label="Paid · monthly" /></div><h2 className="mt-4 font-heading text-lg font-bold">{plan.name}</h2><p className="mt-1"><span className="font-heading text-2xl font-bold">{formatINR(plan.monthlyPaise)}</span><span className="text-[10px] text-studio-muted"> / member / month</span></p><ul className="mt-3 space-y-1.5">{plan.benefits.map((benefit) => <li key={benefit} className="flex items-center gap-1.5 text-[9px] text-studio-muted"><Check size={11} className="text-studio-lime" />{benefit}</li>)}</ul></Panel>)}<Panel className="flex min-h-[208px] items-center justify-center border-dashed bg-studio-bg/45 p-4 text-center"><div><span className="mx-auto grid size-9 place-items-center rounded-xl bg-studio-raised text-studio-muted"><CirclePlus size={17} /></span><p className="mt-3 text-xs font-semibold">Build a paid tier</p><p className="mt-1 text-[9px] text-studio-muted">Configure a monthly price and benefits.</p><Button onClick={() => setOpen(true)} variant="ghost" size="sm" className="mt-2 h-8 text-[10px] text-studio-lime">Add a plan</Button></div></Panel></div>
    <div className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4"><Panel className="p-3.5"><p className="text-[9px] text-studio-muted">Active members</p><p className="mt-1 font-heading text-xl font-bold text-studio-lime">{members.length - paused.length}</p></Panel><Panel className="p-3.5"><p className="text-[9px] text-studio-muted">Monthly recurring</p><p className="mt-1 font-heading text-xl font-bold">{formatINR(members.reduce((sum, member) => sum + (plans.find((plan) => plan.name === member.member)?.monthlyPaise ?? 0), 0))}</p></Panel><Panel className="p-3.5"><p className="text-[9px] text-studio-muted">Renewals soon</p><p className="mt-1 font-heading text-xl font-bold">4</p></Panel><Panel className="p-3.5"><p className="text-[9px] text-studio-muted">Churn this month</p><p className="mt-1 font-heading text-xl font-bold text-studio-warning">2.4%</p></Panel></div>
    <Panel padding={false}><div className="px-4 pt-4 sm:px-5"><SectionTitle title="Member subscriptions" detail="Pause, resume or move a membership between paid plans." /></div><DataTable data={members} columns={columns} searchPlaceholder="Search member name…" emptyTitle="No active members" emptyDescription="Add a membership from the customer profile or invite a player to a paid plan." /></Panel>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent className="studio-dialog max-w-[440px]"><DialogHeader><DialogTitle className="font-heading text-base">Create a paid membership</DialogTitle><DialogDescription className="text-xs leading-5 text-studio-muted">Studio does not offer free tiers or free trials. Set a monthly price from ₹199 or higher.</DialogDescription></DialogHeader><form onSubmit={form.handleSubmit(submit)} className="space-y-3"><div className="space-y-1.5"><Label htmlFor="plan-name" className="text-[10px] text-studio-muted">Plan name</Label><Input id="plan-name" {...form.register("name")} placeholder="e.g. Pro Player" className="studio-input h-9 text-xs" />{form.formState.errors.name ? <p className="text-[9px] text-studio-danger">{form.formState.errors.name.message}</p> : null}</div><div className="space-y-1.5"><Label htmlFor="plan-price" className="text-[10px] text-studio-muted">Monthly price (₹)</Label><Input id="plan-price" type="number" step={1} min={199} {...form.register("monthlyRupees", { valueAsNumber: true })} className="studio-input h-9 text-xs" />{form.formState.errors.monthlyRupees ? <p className="text-[9px] text-studio-danger">{form.formState.errors.monthlyRupees.message}</p> : null}</div><div className="space-y-1.5"><Label htmlFor="plan-benefit" className="text-[10px] text-studio-muted">A key benefit</Label><Input id="plan-benefit" {...form.register("benefit")} placeholder="e.g. 10% off PC sessions" className="studio-input h-9 text-xs" />{form.formState.errors.benefit ? <p className="text-[9px] text-studio-danger">{form.formState.errors.benefit.message}</p> : null}</div><DialogFooter className="studio-dialog-footer flex-row justify-end gap-2 border-0 bg-transparent p-0"><Button type="button" variant="outline" onClick={() => setOpen(false)} className="studio-secondary-button h-9 text-xs">Cancel</Button><Button type="submit" className="studio-primary-button h-9 text-xs">Create paid plan</Button></DialogFooter></form></DialogContent></Dialog>
  </div>;
}

const staffSchema = z.object({ name: z.string().trim().min(2, "Enter a team member name."), email: z.string().trim().email("Enter a valid work email."), role: z.enum(["owner", "admin", "manager", "receptionist", "cashier"]), outlet: z.string().min(1, "Choose an outlet."), });
type StaffForm = z.infer<typeof staffSchema>;

export function StaffPage() {
  const staff = useStudioStore((state) => state.staff);
  const outlets = useStudioStore((state) => state.outlets);
  const createStaff = useStudioStore((state) => state.createStaff);
  const updateStaff = useStudioStore((state) => state.updateStaff);
  const [open, setOpen] = useState(false);
  const form = useForm<StaffForm>({ resolver: zodResolver(staffSchema), defaultValues: { name: "", email: "", role: "receptionist", outlet: outlets[0]?.name ?? "Bandra Arena" } });
  const columns: ColumnDef<StaffMember, unknown>[] = [
    { accessorKey: "name", header: "Team member", cell: ({ row }) => <span className="flex items-center gap-2"><span className="grid size-7 place-items-center rounded-full bg-studio-raised font-heading text-[9px] font-bold">{row.original.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span><span><span className="block font-semibold">{row.original.name}</span><span className="mt-0.5 block text-[9px] text-studio-muted">{row.original.email}</span></span></span> },
    { accessorKey: "role", header: "Workspace role", cell: ({ row }) => <select aria-label={`Role for ${row.original.name}`} value={row.original.role} onChange={(event) => updateStaff(row.original.id, { role: event.target.value as StudioRole })} className="studio-native-select h-8 w-[156px] px-2 py-1">{Object.keys(ROLE_LABELS).map((role) => <option key={role} value={role}>{ROLE_LABELS[role as StudioRole]}</option>)}</select> },
    { accessorKey: "outlet", header: "Assigned outlet", cell: ({ row }) => <span className="text-studio-muted">{row.original.outlet}</span> },
    { accessorKey: "lastActive", header: "Last active", cell: ({ row }) => <span className="text-[10px] text-studio-muted">{row.original.lastActive}</span> },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <StatusPill status={row.original.status} /> },
    { id: "action", header: "Access", enableSorting: false, cell: ({ row }) => <Button variant="ghost" size="xs" onClick={() => updateStaff(row.original.id, { status: row.original.status === "suspended" ? "active" : "suspended" })} className="text-studio-muted">{row.original.status === "suspended" ? "Restore" : "Suspend"}</Button> },
  ];
  function submit(values: StaffForm) {
    createStaff(values);
    setOpen(false);
    form.reset({ ...values, name: "", email: "" });
  }
  return <div><PageHeader title="Staff & roles" description="Keep the team roster connected to each venue and preview role-specific menus." eyebrow="People & access" actions={<Button onClick={() => setOpen(true)} className="studio-primary-button h-9 gap-2 text-xs"><UserPlus size={14} /> Invite staff</Button>} />
    <Panel className="mb-5 border-studio-warning/20 bg-studio-warning/[.045]"><div className="flex items-start gap-3"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-studio-warning" /><div><p className="text-[10px] font-semibold">Demo role views are not production authorization</p><p className="mt-1 text-[9px] leading-4 text-studio-muted">Changing a role updates this preview&apos;s navigation only. A backend identity and permission system must enforce real access before deployment.</p></div></div></Panel>
    <div className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">{[["Team members", staff.length], ["Active today", staff.filter((member) => member.status === "active").length], ["Invites pending", staff.filter((member) => member.status === "invited").length], ["Outlets staffed", new Set(staff.map((member) => member.outlet)).size]].map(([label, value]) => <Panel key={String(label)} className="p-3.5"><p className="text-[9px] text-studio-muted">{label}</p><p className="mt-1 font-heading text-xl font-bold">{value}</p></Panel>)}</div>
    <Panel padding={false}><div className="px-4 pt-4 sm:px-5"><SectionTitle title="Workspace roster" detail="Changing a role here is a frontend demonstration only." /></div><DataTable data={staff} columns={columns} searchPlaceholder="Search names, emails or outlets…" emptyTitle="No team members found" emptyDescription="Invite a staff member to create the first roster entry." /></Panel>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent className="studio-dialog max-w-[480px]"><DialogHeader><DialogTitle className="font-heading text-base">Invite a staff member</DialogTitle><DialogDescription className="text-xs text-studio-muted">This prepares a mock invitation in the workspace state. It does not send an email.</DialogDescription></DialogHeader><form onSubmit={form.handleSubmit(submit)} className="space-y-3"><div className="space-y-1.5"><Label htmlFor="staff-name" className="text-[10px] text-studio-muted">Full name</Label><Input id="staff-name" {...form.register("name")} placeholder="Team member's name" className="studio-input h-9 text-xs" />{form.formState.errors.name ? <p className="text-[9px] text-studio-danger">{form.formState.errors.name.message}</p> : null}</div><div className="space-y-1.5"><Label htmlFor="staff-email" className="text-[10px] text-studio-muted">Work email</Label><Input id="staff-email" type="email" {...form.register("email")} placeholder="name@mygamingslot.com" className="studio-input h-9 text-xs" />{form.formState.errors.email ? <p className="text-[9px] text-studio-danger">{form.formState.errors.email.message}</p> : null}</div><div className="grid gap-3 sm:grid-cols-2"><div className="space-y-1.5"><Label htmlFor="staff-role" className="text-[10px] text-studio-muted">Workspace role</Label><select id="staff-role" {...form.register("role")} className="studio-native-select">{Object.keys(ROLE_LABELS).map((role) => <option key={role} value={role}>{ROLE_LABELS[role as StudioRole]}</option>)}</select></div><div className="space-y-1.5"><Label htmlFor="staff-outlet" className="text-[10px] text-studio-muted">Outlet</Label><select id="staff-outlet" {...form.register("outlet")} className="studio-native-select">{outlets.map((outlet) => <option key={outlet.id} value={outlet.name}>{outlet.name}</option>)}</select></div></div><DialogFooter className="studio-dialog-footer flex-row justify-end gap-2 border-0 bg-transparent p-0"><Button type="button" variant="outline" onClick={() => setOpen(false)} className="studio-secondary-button h-9 text-xs">Cancel</Button><Button type="submit" className="studio-primary-button h-9 gap-2 text-xs"><Mail size={13} /> Prepare invite</Button></DialogFooter></form></DialogContent></Dialog>
  </div>;
}

const outletSchema = z.object({ name: z.string().trim().min(2, "Enter an outlet name."), city: z.string().trim().min(2, "Enter a city."), code: z.string().trim().min(3, "Use at least three characters for the venue code.").max(10), orgId: z.string().min(1), });
type OutletForm = z.infer<typeof outletSchema>;

export function OutletsPage() {
  const outlets = useStudioStore((state) => state.outlets);
  const organizationId = useStudioStore((state) => state.organizationId);
  const outletId = useStudioStore((state) => state.outletId);
  const setOutlet = useStudioStore((state) => state.setOutlet);
  const createOutlet = useStudioStore((state) => state.createOutlet);
  const stations = useStudioStore((state) => state.stations);
  const [open, setOpen] = useState(false);
  const form = useForm<OutletForm>({ resolver: zodResolver(outletSchema), defaultValues: { name: "", city: "Mumbai", code: "MUM-03", orgId: organizationId } });
  const organizations = ORGANIZATIONS;
  function submit(values: OutletForm) {
    createOutlet({ ...values, status: "setup" });
    setOpen(false);
    form.reset({ name: "", city: "Mumbai", code: "MUM-03", orgId: organizationId });
  }
  return <div><PageHeader title="Multi-outlet management" description="See venue coverage, compare floor health and switch the active operating context." eyebrow="Organization" actions={<Button onClick={() => { form.setValue("orgId", organizationId); setOpen(true); }} className="studio-primary-button h-9 gap-2 text-xs"><Plus size={14} /> Add outlet</Button>} />
    <div className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">{[["Total venues", outlets.length], ["Live", outlets.filter((outlet) => outlet.status === "live").length], ["In setup", outlets.filter((outlet) => outlet.status === "setup").length], ["Cities", new Set(outlets.map((outlet) => outlet.city)).size]].map(([label, value]) => <Panel key={String(label)} className="p-3.5"><p className="text-[9px] text-studio-muted">{label}</p><p className="mt-1 font-heading text-xl font-bold">{value}</p></Panel>)}</div>
    <Panel className="mb-5"><SectionTitle title="Organizations" detail="Select the business context from the workspace switcher above." />{organizations.map((organization) => { const orgOutlets = outlets.filter((outlet) => outlet.orgId === organization.id); return <div key={organization.id} className={cn("mb-2 flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center", organization.id === organizationId ? "border-studio-lime/25 bg-studio-lime/[.035]" : "border-studio-border bg-studio-bg/60")}><span className="grid size-9 place-items-center rounded-lg bg-studio-raised font-heading text-[10px] font-bold text-studio-lime">{organization.initials}</span><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold">{organization.name}</p><p className="mt-1 text-[9px] text-studio-muted">{organization.plan} plan · {orgOutlets.length} outlets</p></div>{organization.id === organizationId ? <StatusPill status="active" label="Active organization" /> : <Button variant="outline" size="sm" onClick={() => { const outlet = orgOutlets[0]; if (outlet) setOutlet(outlet.id); }} className="studio-secondary-button h-8 text-[10px]">Switch context</Button>}</div>; })}</Panel>
    <SectionTitle title="Your outlets" detail="Live operating status updates when you switch the selected outlet." />
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{outlets.map((outlet, index) => {
      const org = organizations.find((item) => item.id === outlet.orgId);
      const active = outlet.id === outletId;
      const occupancy = [63, 78, 0, 54, 0, 42][index % 6];
      const isCurrentOrg = organizationId === outlet.orgId;
      return <Panel key={outlet.id} className={cn("relative p-4", active && "border-studio-lime/30")}><div className="flex items-start justify-between"><span className="grid size-9 place-items-center rounded-lg bg-studio-violet/10 text-studio-violet"><Building2 size={16} /></span><StatusPill status={outlet.status === "live" ? "active" : "paused"} label={outlet.status === "live" ? "Live" : "Setup"} /></div><h3 className="mt-4 font-heading text-sm font-bold">{outlet.name}</h3><p className="mt-1 flex items-center gap-1 text-[9px] text-studio-muted"><MapPin size={11} />{outlet.city} · {outlet.code}</p><p className="mt-1 text-[9px] text-studio-dim">{org?.name}</p><div className="mt-4 border-t border-studio-border pt-3"><div className="flex justify-between text-[9px]"><span className="text-studio-muted">Occupancy today</span><span className="font-mono">{outlet.status === "live" ? occupancy : "—"}%</span></div><div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-studio-raised"><div className="h-full rounded-full bg-studio-lime" style={{ width: `${outlet.status === "live" ? occupancy : 0}%` }} /></div><div className="mt-3 flex justify-between text-[9px] text-studio-muted"><span>{isCurrentOrg ? stations.length : 12} stations</span><span>{outlet.status === "live" ? "Trading" : "Not open yet"}</span></div></div><Button disabled={active} variant={active ? "ghost" : "outline"} onClick={() => setOutlet(outlet.id)} className={cn("mt-3 h-8 w-full text-[10px]", active ? "text-studio-lime" : "studio-secondary-button")}>{active ? "Current workspace" : "Switch to outlet"}{active ? <Check size={12} /> : <ChevronRight size={12} />}</Button></Panel>;
    })}</div>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent className="studio-dialog max-w-[460px]"><DialogHeader><DialogTitle className="font-heading text-base">Add an outlet</DialogTitle><DialogDescription className="text-xs text-studio-muted">This creates a setup-stage outlet in the current local workspace only.</DialogDescription></DialogHeader><form onSubmit={form.handleSubmit(submit)} className="space-y-3">{([ ["name", "Venue name", "e.g. Powai Arena"], ["city", "City", "Mumbai"], ["code", "Venue code", "MUM-03"] ] as const).map(([name, label, placeholder]) => <div key={name} className="space-y-1.5"><Label htmlFor={`outlet-${name}`} className="text-[10px] text-studio-muted">{label}</Label><Input id={`outlet-${name}`} {...form.register(name)} placeholder={placeholder} className="studio-input h-9 text-xs" />{form.formState.errors[name] ? <p className="text-[9px] text-studio-danger">{form.formState.errors[name]?.message}</p> : null}</div>)}<div className="space-y-1.5"><Label htmlFor="outlet-org" className="text-[10px] text-studio-muted">Organization</Label><select id="outlet-org" {...form.register("orgId")} className="studio-native-select">{organizations.map((organization) => <option key={organization.id} value={organization.id}>{organization.name}</option>)}</select></div><DialogFooter className="studio-dialog-footer flex-row justify-end gap-2 border-0 bg-transparent p-0"><Button type="button" variant="outline" onClick={() => setOpen(false)} className="studio-secondary-button h-9 text-xs">Cancel</Button><Button type="submit" className="studio-primary-button h-9 text-xs">Add outlet</Button></DialogFooter></form></DialogContent></Dialog>
  </div>;
}

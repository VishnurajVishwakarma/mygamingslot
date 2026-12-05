"use client";

import { useState } from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { Coins, Eye, Gift, KeyRound, Plus, Store, UserCheck, UserPlus } from "lucide-react";
import { Badge } from "@nexus/ui/components/ui/badge";
import { Button } from "@nexus/ui/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@nexus/ui/components/ui/dialog";
import { Input } from "@nexus/ui/components/ui/input";
import { Label } from "@nexus/ui/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@nexus/ui/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@nexus/ui/components/ui/tabs";
import { CurrencyText, DataTable, PageHeader, Panel, SectionTitle, StatusPill } from "@/components/studio/studio-ui";
import { ROLE_LABELS, type Customer, type StaffMember, type StudioRole } from "@/lib/studio-data";
import { OWNER_TRANSPARENCY_DISCLOSURE } from "@/lib/studio-demo-data";
import { useStudioStore } from "@/lib/studio-store";

export function CustomersPage() {
  const customers = useStudioStore((state) => state.customers);
  const loyaltyCoins = useStudioStore((state) => state.loyaltyCoins);
  const referrerCoins = useStudioStore((state) => state.referralBonusReferrerCoins);
  const friendCoins = useStudioStore((state) => state.referralBonusFriendCoins);
  const updateReferralCoins = useStudioStore((state) => state.updateReferralCoins);
  const awardCoins = useStudioStore((state) => state.awardLoyaltyCoins);
  const createCustomer = useStudioStore((state) => state.createCustomer);

  const [segment, setSegment] = useState<"all" | "regulars" | "off-peak" | "at-risk">("all");
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+91 ");
  const [email, setEmail] = useState("");

  const filtered = customers.filter((customer) => {
    if (segment === "regulars") return customer.visits >= 12;
    if (segment === "off-peak") return customer.member === "Core" || (loyaltyCoins[customer.id] ?? 0) > 0;
    if (segment === "at-risk") return customer.status === "inactive";
    return true;
  });

  const columns: ColumnDef<Customer, unknown>[] = [
    {
      accessorKey: "name",
      header: "Player",
      cell: ({ row }) => (
        <div>
          <span className="block font-semibold">{row.original.name}</span>
          <span className="mt-0.5 block font-mono text-xs text-studio-muted">{row.original.phone}</span>
        </div>
      ),
    },
    { accessorKey: "visits", header: "Visits", cell: ({ row }) => <span className="font-mono">{row.original.visits}</span> },
    { accessorKey: "spendPaise", header: "Lifetime spend", cell: ({ row }) => <CurrencyText amountPaise={row.original.spendPaise} className="font-semibold" /> },
    {
      id: "coins",
      header: "Off-peak coins",
      cell: ({ row }) => (
        <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-studio-lime">
          <Coins size={12} /> {loyaltyCoins[row.original.id] ?? 0}
        </span>
      ),
    },
    { accessorKey: "status", header: "Segment", cell: ({ row }) => <StatusPill status={row.original.status} /> },
    {
      id: "action",
      header: "Off-peak boost",
      cell: ({ row }) => (
        <Button
          type="button"
          variant="outline"
          onClick={() => awardCoins(row.original.id, 100, "Afternoon fill promo")}
          className="studio-secondary-button min-h-9 text-xs"
        >
          +100 coins
        </Button>
      ),
    },
  ];

  function addNewCustomer() {
    if (!name.trim()) return;
    createCustomer({ name: name.trim(), phone: phone.trim(), email: email.trim() || "guest@example.com" });
    setName("");
    setEmail("");
    setOpen(false);
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Customers"
        title="Players & coins"
        description="Segment regulars, award non-withdrawable loyalty coins to fill slow hours, and configure referral coin bonuses. Zero gift cards or underage streaks."
        actions={
          <Button onClick={() => setOpen(true)} className="studio-primary-button min-h-11 gap-2 text-xs sm:min-h-9">
            <UserPlus size={14} /> Add player
          </Button>
        }
      />

      <Panel>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Gift size={16} className="text-studio-lime" />
            <SectionTitle title="Referral coins (shared with Parties & tournaments)" detail="Awarded when a regular brings a new walk-in or booked friend." />
          </div>
          <Link href="/studio/packages" className="text-xs text-studio-lime hover:underline">Also on Parties &amp; tournaments →</Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="cust-ref-referrer" className="text-xs text-studio-muted">Referrer off-peak coins</Label>
            <Input
              id="cust-ref-referrer"
              type="number"
              value={referrerCoins}
              onChange={(e) => updateReferralCoins(Math.max(0, Number(e.target.value) || 0), friendCoins)}
              className="h-11 font-mono"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cust-ref-friend" className="text-xs text-studio-muted">Referred friend coins</Label>
            <Input
              id="cust-ref-friend"
              type="number"
              value={friendCoins}
              onChange={(e) => updateReferralCoins(referrerCoins, Math.max(0, Number(e.target.value) || 0))}
              className="h-11 font-mono"
            />
          </div>
        </div>
      </Panel>

      <Panel padding={false}>
        <Tabs value={segment} onValueChange={(v) => setSegment(v as typeof segment)}>
          <div className="flex flex-col gap-3 border-b border-studio-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <SectionTitle title="Player directory" detail="Coins are non-withdrawable off-peak café credits." />
            <TabsList className="studio-tabs">
              <TabsTrigger value="all">All ({customers.length})</TabsTrigger>
              <TabsTrigger value="regulars">Regulars</TabsTrigger>
              <TabsTrigger value="off-peak">Coin holders</TabsTrigger>
              <TabsTrigger value="at-risk">At-risk</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value={segment} className="mt-0">
            <DataTable
              data={filtered}
              columns={columns}
              searchPlaceholder="Search player or phone…"
              mobileCard={(row) => (
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-studio-fg">{row.name}</p>
                      <p className="font-mono text-xs text-studio-muted">{row.phone} · {row.visits} visits</p>
                    </div>
                    <StatusPill status={row.status} />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-studio-border/80 pt-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-studio-lime">
                      <Coins size={13} /> {loyaltyCoins[row.id] ?? 0} coins · <CurrencyText amountPaise={row.spendPaise} />
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => awardCoins(row.id, 100, "Afternoon fill promo")}
                      className="studio-secondary-button min-h-11 text-xs"
                    >
                      +100 coins
                    </Button>
                  </div>
                </div>
              )}
            />
          </TabsContent>
        </Tabs>
      </Panel>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="studio-dialog sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">New player profile</DialogTitle>
            <DialogDescription>Capture contact info for bookings, khata tabs and off-peak coins.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1.5"><Label htmlFor="cust-name">Name</Label><Input id="cust-name" value={name} onChange={(e) => setName(e.target.value)} className="h-11" /></div>
            <div className="space-y-1.5"><Label htmlFor="cust-phone">Phone</Label><Input id="cust-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="h-11 font-mono" /></div>
            <div className="space-y-1.5"><Label htmlFor="cust-email">Email</Label><Input id="cust-email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11" /></div>
          </div>
          <DialogFooter className="studio-dialog-footer gap-2">
            <Button variant="outline" onClick={() => setOpen(false)} className="studio-secondary-button min-h-11 sm:min-h-9">Cancel</Button>
            <Button onClick={addNewCustomer} className="studio-primary-button min-h-11 sm:min-h-9">Save player</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function MembershipsPage() {
  const setToast = useStudioStore((state) => state.setToast);
  const plans = [
    { id: "offpeak-pass", name: "Off-Peak Weekday Pass", pricePaise: 99900, window: "Mon–Thu · 11 AM – 5 PM", perks: "12 PC hours + 200 non-withdrawable off-peak coins" },
    { id: "squad-core", name: "Core Gamer 20-Hour Pack", pricePaise: 249900, window: "Any day · PC & PS5", perks: "20 prepaid hours · priority Discord squad queue" },
    { id: "pro-esports", name: "Arena Pro Boot-Camp", pricePaise: 449900, window: "All zones + 240Hz Pro Booth", perks: "40 prepaid hours + Sunday tournament entry waiver" },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Customers"
        title="Passes & prepaid"
        description="Prepaid hour packs and weekday passes for your regulars — strictly zero gift cards or underage streak mechanics."
      />
      <div className="grid gap-4 lg:grid-cols-3">
        {plans.map((plan, index) => (
          <Panel key={plan.id} className="flex flex-col justify-between">
            <div>
              <Badge className="studio-badge studio-badge-violet">{plan.window}</Badge>
              <h2 className="mt-3 font-heading text-lg font-semibold text-studio-fg">{plan.name}</h2>
              <p className="mt-2 text-xs leading-5 text-studio-muted">{plan.perks}</p>
            </div>
            <div className="mt-5 border-t border-studio-border pt-4">
              <CurrencyText amountPaise={plan.pricePaise} className="text-2xl font-semibold text-studio-fg" />
              <Button
                variant={index === 0 ? "default" : "outline"}
                onClick={() => setToast(`Updated pass settings for ${plan.name}.`)}
                className={index === 0 ? "studio-primary-button mt-3 min-h-11 w-full text-xs" : "studio-secondary-button mt-3 min-h-11 w-full text-xs"}
              >
                Issue to walk-in player
              </Button>
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}

export function StaffPage() {
  const staff = useStudioStore((state) => state.staff);
  const staffPins = useStudioStore((state) => state.staffPins);
  const checkInPin = useStudioStore((state) => state.checkInStaffPin);
  const createStaff = useStudioStore((state) => state.createStaff);
  const currentRole = useStudioStore((state) => state.role);
  const setRole = useStudioStore((state) => state.setRole);

  const [pinInputs, setPinInputs] = useState<Record<string, string>>({});
  const [inviteOpen, setInviteOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState<StudioRole>("cashier");

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Team & security"
        title="Staff & PINs"
        description="Shift roster, 4-digit PIN clock-in (zero selfie check-ins), and transparent visibility of what the owner can see. Payroll stays later."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button nativeButton={false} render={<Link href="/studio/cash#staff-leak-flags" />} variant="outline" className="studio-secondary-button min-h-11 text-xs sm:min-h-9">
              Staff leak flags
            </Button>
            <Button onClick={() => setInviteOpen(true)} className="studio-primary-button min-h-11 gap-2 text-xs sm:min-h-9">
              <Plus size={14} /> Invite staff member
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <SectionTitle title="Shifts & 4-digit PIN check-in" detail="Enter a staff member's PIN (e.g. 1101, 2402, 4821, 7319, 5590) to clock in/out." />
          <div className="mt-4 space-y-2.5">
            {staff.map((member: StaffMember) => {
              const pinRecord = staffPins[member.id] ?? { pin: "1234", checkedIn: false, shift: "Flexible shift", checkInAt: "Not checked in" };
              return (
                <div
                  key={member.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-studio-border bg-studio-bg/60 p-3.5"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-studio-fg">{member.name}</p>
                      <Badge className="studio-badge studio-badge-violet">{ROLE_LABELS[member.role]}</Badge>
                      <Badge className={pinRecord.checkedIn ? "studio-badge studio-badge-lime" : "studio-badge studio-badge-warning"}>
                        {pinRecord.checkedIn ? "On shift" : "Off shift"}
                      </Badge>
                    </div>
                    <p className="mt-1 font-mono text-xs text-studio-muted">
                      {pinRecord.shift} · {pinRecord.checkInAt} · PIN: {pinRecord.pin}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      aria-label={`PIN for ${member.name}`}
                      placeholder="4-digit PIN"
                      maxLength={4}
                      value={pinInputs[member.id] ?? ""}
                      onChange={(e) => setPinInputs((prev) => ({ ...prev, [member.id]: e.target.value }))}
                      className="h-11 w-28 font-mono text-xs"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => checkInPin(member.id, pinInputs[member.id] ?? pinRecord.pin)}
                      className="studio-secondary-button min-h-11 gap-1.5 text-xs sm:min-h-9"
                    >
                      <KeyRound size={13} /> {pinRecord.checkedIn ? "Clock out" : "Clock in"}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel>
            <div className="flex items-center gap-2">
              <Eye size={16} className="text-studio-lime" />
              <SectionTitle title="What the owner can see" detail="Clear disclosure for desk staff — zero hidden tracking." />
            </div>
            <ul className="mt-3 space-y-2 text-xs leading-5 text-studio-muted">
              {OWNER_TRANSPARENCY_DISCLOSURE.map((point) => (
                <li key={point} className="flex items-start gap-2 rounded-lg border border-studio-border bg-studio-bg/50 p-2.5">
                  <UserCheck size={14} className="mt-0.5 shrink-0 text-studio-success" />
                  <span className="text-studio-fg">{point}</span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel>
            <SectionTitle title="Preview role permissions" detail="Test sidebar visibility by staff role." />
            <div className="mt-3 flex flex-wrap gap-2">
              {(["owner", "manager", "receptionist", "cashier"] as const).map((r) => (
                <Button
                  key={r}
                  variant="outline"
                  onClick={() => setRole(r)}
                  className={currentRole === r ? "min-h-11 border-studio-lime bg-studio-lime/15 text-xs text-studio-lime" : "studio-secondary-button min-h-11 text-xs"}
                >
                  {ROLE_LABELS[r]}
                </Button>
              ))}
            </div>
          </Panel>
        </div>
      </div>

      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent className="studio-dialog sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">Invite floor staff</DialogTitle>
            <DialogDescription>Creates a staff profile and 4-digit check-in PIN.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1.5"><Label htmlFor="st-name">Name</Label><Input id="st-name" value={newName} onChange={(e) => setNewName(e.target.value)} className="h-11" /></div>
            <div className="space-y-1.5"><Label htmlFor="st-email">Email</Label><Input id="st-email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} className="h-11" /></div>
            <div className="space-y-1.5">
              <Label>Role</Label>
              <Select value={newRole} onValueChange={(v) => v && setNewRole(v as StudioRole)}>
                <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                <SelectContent className="studio-popover">
                  {(["manager", "receptionist", "cashier"] as const).map((r) => <SelectItem key={r} value={r}>{ROLE_LABELS[r]}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="studio-dialog-footer gap-2">
            <Button variant="outline" onClick={() => setInviteOpen(false)} className="studio-secondary-button min-h-11 sm:min-h-9">Cancel</Button>
            <Button
              onClick={() => {
                if (!newName.trim()) return;
                createStaff({ name: newName.trim(), email: newEmail.trim() || "staff@mygamingslot.com", role: newRole, outlet: "Bandra Arena" });
                setNewName("");
                setInviteOpen(false);
              }}
              className="studio-primary-button min-h-11 sm:min-h-9"
            >
              Send invite
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function OutletsPage() {
  const outlets = useStudioStore((state) => state.outlets);
  const activeOutletId = useStudioStore((state) => state.outletId);
  const setOutlet = useStudioStore((state) => state.setOutlet);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Setup"
        title="Outlets"
        description="Switch active venue workspace. Multi-branch consolidated comparisons stay out of v1 (later)."
      />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {outlets.map((outlet) => {
          const isActive = outlet.id === activeOutletId;
          return (
            <Panel key={outlet.id} className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Store size={16} className="text-studio-lime" />
                  <StatusPill status={outlet.status === "live" ? "active" : "pending"} label={outlet.status} />
                </div>
                <h2 className="mt-3 font-heading text-base font-semibold text-studio-fg">{outlet.name}</h2>
                <p className="mt-1 font-mono text-xs text-studio-muted">{outlet.city} · {outlet.code}</p>
              </div>
              <Button
                variant={isActive ? "default" : "outline"}
                onClick={() => setOutlet(outlet.id)}
                className={isActive ? "studio-primary-button mt-4 min-h-11 w-full text-xs" : "studio-secondary-button mt-4 min-h-11 w-full text-xs"}
              >
                {isActive ? "Current workspace" : "Switch to outlet"}
              </Button>
            </Panel>
          );
        })}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ColumnDef } from "@tanstack/react-table";
import { Banknote, Bolt, Check, CheckCircle2, Clock3, Coffee, CreditCard, Droplets, Minus, Plus, ReceiptText, Search, ShieldCheck, ShoppingBag, Sparkles, TicketCheck, Trash2, Utensils, WalletCards } from "lucide-react";
import { Button } from "@nexus/ui/components/ui/button";
import { Input } from "@nexus/ui/components/ui/input";
import { Label } from "@nexus/ui/components/ui/label";
import { Checkbox } from "@nexus/ui/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@nexus/ui/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@nexus/ui/components/ui/tabs";
import { PageHeader, SectionTitle, Panel, DataTable, MetricCard, StatusPill, CurrencyText } from "@/components/studio/studio-ui";
import { DEMO_NOW, formatINR, formatClock, methodLabel, PRODUCT_SEED, transactionTypeLabel, type PaymentMethod, type PosProduct, type Transaction } from "@/lib/studio-data";
import { cartAmounts, useStudioStore } from "@/lib/studio-store";
import { cn } from "@nexus/ui/lib/utils";

const productIcons: Record<string, React.ComponentType<{ size?: number }>> = {
  bolt: Bolt, coffee: Coffee, fries: Utensils, snack: ShoppingBag, bowl: Utensils, sock: Sparkles, drop: Droplets, chocolate: TicketCheck,
};

export function PosPage() {
  const [category, setCategory] = useState("All items");
  const [query, setQuery] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("cash");
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [upiRef, setUpiRef] = useState("");
  const [verified, setVerified] = useState(false);
  const [splitCashRupees, setSplitCashRupees] = useState(0);
  const [customer, setCustomer] = useState("Walk-in guest");
  const [lastInvoice, setLastInvoice] = useState<Transaction | null>(null);
  const products = PRODUCT_SEED;
  const cart = useStudioStore((state) => state.cart);
  const stations = useStudioStore((state) => state.stations);
  const sessions = useStudioStore((state) => state.sessions);
  const addProduct = useStudioStore((state) => state.addCartProduct);
  const setQuantity = useStudioStore((state) => state.setCartQuantity);
  const clearCart = useStudioStore((state) => state.clearCart);
  const addTransaction = useStudioStore((state) => state.addTransaction);
  const totals = cartAmounts(cart);
  const activeStationPresets = stations
    .filter((station) => station.status === "active" && station.sessionId)
    .slice(0, 3)
    .map((station) => {
      const s = sessions.find((item) => item.id === station.sessionId);
      return s ? `${station.id} · ${s.customer}` : station.id;
    });

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key === "Enter" && cart.length > 0 && !paymentOpen && !successOpen) {
        event.preventDefault();
        setPaymentOpen(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cart.length, paymentOpen, successOpen]);
  const filteredProducts = products.filter((product) => (category === "All items" || product.category === category) && product.name.toLowerCase().includes(query.toLowerCase().trim()));
  const splitCashPaise = Math.round(splitCashRupees) * 100;
  const splitUpiPaise = Math.max(0, totals.totalPaise - splitCashPaise);

  function completePayment() {
    if (!cart.length) return;
    const amountPaise = totals.totalPaise;
    if (method === "upi-manual" && (!upiRef.trim() || !verified)) return;
    if (method === "split") {
      if (!Number.isSafeInteger(splitCashPaise) || splitCashPaise < 0 || splitCashPaise > amountPaise || splitCashPaise + splitUpiPaise !== amountPaise || (splitUpiPaise > 0 && (!upiRef.trim() || !verified))) return;
    }
    const reference = method === "upi-manual" ? upiRef.trim() : method === "split" ? `${formatINR(splitCashPaise)} cash + ${upiRef.trim() || "cash"}` : undefined;
    const transaction = addTransaction({ customer: customer.trim() || "Walk-in guest", method, amountPaise, kind: "pos", reference, cashPortionPaise: method === "split" ? splitCashPaise : 0, status: "settled" });
    setLastInvoice(transaction);
    clearCart();
    setPaymentOpen(false);
    setSuccessOpen(true);
    setUpiRef("");
    setVerified(false);
    setSplitCashRupees(0);
  }

  const cartProducts = cart.map((line) => ({ ...line, product: products.find((product) => product.id === line.productId)! })).filter((line) => line.product);

  return <div><PageHeader title="POS & billing" description="Build a food, drink or merchandise order and review its invoice before payment." eyebrow="Point of sale" actions={<span className="studio-badge studio-badge-cyan"><span className="size-1.5 rounded-full bg-current" />Demo register connected</span>} />
    <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,.75fr)]">
      <Panel padding={false} className="min-w-0">
        <div className="flex flex-col gap-3 border-b border-studio-border p-4 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-heading text-sm font-semibold">Add to order</h2><p className="mt-1 text-xs text-studio-muted">Tap an item to add one unit.</p></div><div className="relative w-full sm:max-w-[220px]"><Search size={13} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-studio-muted" /><Input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search products" placeholder="Search products…" className="studio-input h-9 pl-9 text-xs" /></div></div>
        <Tabs value={category} onValueChange={setCategory}><div className="overflow-x-auto border-b border-studio-border px-3 pt-3"><TabsList className="studio-tabs"><TabsTrigger value="All items">All items</TabsTrigger><TabsTrigger value="Drinks">Drinks</TabsTrigger><TabsTrigger value="Snacks">Snacks</TabsTrigger><TabsTrigger value="Merch">Merch</TabsTrigger></TabsList></div>
          <TabsContent value={category} className="mt-0"><div className="grid grid-cols-2 gap-2.5 p-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-3 2xl:grid-cols-4">
            {filteredProducts.map((product) => <ProductButton key={product.id} product={product} add={() => addProduct(product.id)} />)}
            {!filteredProducts.length ? <div className="col-span-full py-12 text-center text-xs text-studio-muted">No items match this search.</div> : null}
          </div></TabsContent>
        </Tabs>
      </Panel>
      <div className="min-w-0 space-y-4">
        <Panel padding={false}>
          <div className="flex items-center justify-between border-b border-studio-border px-4 py-3.5"><div><h2 className="font-heading text-sm font-semibold">Invoice preview</h2><p className="mt-1 font-mono text-xs text-studio-muted">{lastInvoice?.id ?? "DRAFT · MUM-01"}</p></div><ReceiptText size={17} className="text-studio-muted" /></div>
          <div className="border-b border-dashed border-studio-border px-4 py-3">
            <label htmlFor="pos-customer" className="mb-1.5 block text-xs font-semibold text-studio-muted">Customer / station</label>
            <Input id="pos-customer" value={customer} onChange={(event) => setCustomer(event.target.value)} className="studio-input h-8 text-xs" />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {["Walk-in guest", ...activeStationPresets].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setCustomer(preset)}
                  className={cn(
                    "rounded-md border px-2 py-0.5 text-xs transition-colors",
                    customer === preset ? "border-studio-lime bg-studio-raised text-studio-fg" : "border-studio-border bg-studio-bg text-studio-muted hover:text-studio-fg",
                  )}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
          <div className="min-h-[118px] divide-y divide-studio-border/70 px-4">
            {cartProducts.length ? cartProducts.map(({ product, quantity }) => <div key={product.id} className="flex items-center gap-2 py-2.5"><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold">{product.name}</p><p className="mt-0.5 text-xs text-studio-muted">{formatINR(product.pricePaise)} each</p></div><div className="flex items-center gap-1 rounded-md border border-studio-border bg-studio-bg p-0.5"><button type="button" aria-label={`Remove one ${product.name}`} onClick={() => setQuantity(product.id, quantity - 1)} className="grid size-6 place-items-center rounded text-studio-muted hover:bg-studio-raised"><Minus size={11} /></button><span className="min-w-5 text-center font-mono text-xs">{quantity}</span><button type="button" aria-label={`Add one ${product.name}`} onClick={() => addProduct(product.id)} className="grid size-6 place-items-center rounded text-studio-muted hover:bg-studio-raised"><Plus size={11} /></button></div><span className="w-16 text-right text-xs font-semibold">{formatINR(product.pricePaise * quantity)}</span></div>) : <div className="grid min-h-[116px] place-items-center text-center"><div><ShoppingBag size={20} className="mx-auto text-studio-dim" /><p className="mt-2 text-xs text-studio-muted">Your order is empty</p><p className="mt-1 text-xs text-studio-dim">Choose an item to build an invoice.</p></div></div>}
          </div>
          <div className="space-y-2 border-t border-studio-border bg-studio-bg/40 px-4 py-3 text-xs"><div className="flex justify-between"><span className="text-studio-muted">Subtotal</span><CurrencyText amountPaise={totals.subtotalPaise} /></div><div className="flex justify-between"><span className="text-studio-muted">GST · 18% included in demo</span><CurrencyText amountPaise={totals.taxPaise} /></div><div className="flex justify-between border-t border-studio-border pt-2 text-xs font-semibold"><span>Total due</span><CurrencyText amountPaise={totals.totalPaise} className="text-studio-lime" /></div></div>
          <div className="space-y-2 p-4 pt-3"><label htmlFor="pos-payment-method" className="text-xs font-semibold text-studio-muted">Payment method</label><select id="pos-payment-method" value={method} onChange={(event) => setMethod(event.target.value as PaymentMethod)} className="studio-native-select"><option value="cash">Cash</option><option value="upi-manual">Manually verified UPI</option><option value="online">Simulated online payment</option><option value="split">Split payment</option></select><div className="grid grid-cols-[1fr_auto] gap-2"><Button variant="outline" onClick={clearCart} disabled={!cart.length} className="studio-secondary-button h-9 gap-1.5 text-xs"><Trash2 size={12} /> Clear</Button><Button onClick={() => setPaymentOpen(true)} disabled={!cart.length} className="studio-primary-button h-9 gap-2 text-xs"><CreditCard size={13} /> Review payment</Button></div><p className="text-xs leading-4 text-studio-muted">Payment actions are simulated in this workspace. No gateway or financial record is contacted.</p></div>
        </Panel>
        <Panel className="border-studio-violet/20 bg-studio-violet/[.045]"><div className="flex gap-3"><span className="grid size-8 shrink-0 place-items-center rounded-lg bg-studio-violet/15 text-studio-violet"><ShieldCheck size={15} /></span><div><p className="text-xs font-semibold">Manual UPI stays manual</p><p className="mt-1 text-xs leading-4 text-studio-muted">Ask the guest to show a successful transfer before checking the verification box in the confirmation step.</p></div></div></Panel>
      </div>
    </div>

    <Dialog open={paymentOpen} onOpenChange={setPaymentOpen}><DialogContent className="studio-dialog max-w-[480px]"><DialogHeader><DialogTitle className="font-heading text-base font-semibold">Confirm payment</DialogTitle><DialogDescription className="text-xs leading-5 text-studio-muted">Review the total and record a frontend-only payment demonstration.</DialogDescription></DialogHeader>
      <div className="rounded-lg border border-studio-border bg-studio-bg p-3"><div className="flex justify-between text-xs text-studio-muted"><span>{cart.reduce((sum, item) => sum + item.quantity, 0)} line items</span><span>{methodLabel[method]}</span></div><div className="mt-2 flex justify-between font-heading text-lg font-semibold"><span>Total due</span><span className="text-studio-lime">{formatINR(totals.totalPaise)}</span></div></div>
      {method === "upi-manual" || method === "split" ? <div className="space-y-3"><div className="space-y-1.5"><Label htmlFor="upi-ref" className="text-xs text-studio-muted">UPI reference / UTR</Label><Input id="upi-ref" value={upiRef} onChange={(event) => setUpiRef(event.target.value)} placeholder="Enter the reference shown in the guest app" className="studio-input h-9 text-xs" /></div>{method === "split" ? <div className="space-y-1.5"><Label htmlFor="split-cash" className="text-xs text-studio-muted">Cash portion (₹ · whole rupees)</Label><Input id="split-cash" type="number" min={0} step={1} max={Math.floor(totals.totalPaise / 100)} value={splitCashRupees} onChange={(event) => setSplitCashRupees(Math.max(0, Number.parseInt(event.target.value, 10) || 0))} className="studio-input h-9 text-xs" /><p className="text-xs text-studio-muted">Cash {formatINR(splitCashPaise)} + UPI {formatINR(splitUpiPaise)} = {formatINR(totals.totalPaise)}</p></div> : null}<label className="flex items-start gap-2 rounded-lg border border-studio-border p-3"><Checkbox checked={verified} onCheckedChange={(checked) => setVerified(checked === true)} className="mt-0.5" /><span><span className="block text-xs font-semibold">I verified the successful transfer</span><span className="mt-1 block text-xs leading-4 text-studio-muted">This is a manual staff confirmation in demo state.</span></span></label></div> : method === "online" ? <div className="rounded-lg border border-studio-violet/20 bg-studio-violet/[.055] p-3 text-xs leading-5 text-studio-muted"><span className="font-semibold text-studio-violet">Simulated checkout.</span> Selecting confirm creates a demo transaction reference without contacting a payment provider.</div> : <div className="rounded-lg border border-studio-border bg-studio-bg p-3 text-xs leading-5 text-studio-muted">Accept {formatINR(totals.totalPaise)} in cash and record the demo collection.</div>}
      <DialogFooter className="studio-dialog-footer flex-row justify-end gap-2 border-0 bg-transparent p-0"><Button variant="outline" onClick={() => setPaymentOpen(false)} className="studio-secondary-button h-9 text-xs">Back to order</Button><Button onClick={completePayment} disabled={!cart.length || ((method === "upi-manual" || method === "split") && (!verified || !upiRef.trim())) || (method === "split" && splitCashPaise > totals.totalPaise)} className="studio-primary-button h-9 gap-2 text-xs"><Check size={13} /> Confirm {formatINR(totals.totalPaise)}</Button></DialogFooter>
    </DialogContent></Dialog>
    <Dialog open={successOpen} onOpenChange={setSuccessOpen}><DialogContent className="studio-dialog max-w-[400px]"><DialogHeader><DialogTitle className="flex items-center gap-2 font-heading text-base font-semibold"><span className="grid size-7 place-items-center rounded-full bg-studio-success/10 text-studio-success"><CheckCircle2 size={16} /></span>Payment recorded</DialogTitle><DialogDescription className="text-xs text-studio-muted">This demo receipt was prepared for your current outlet.</DialogDescription></DialogHeader><div className="rounded-lg border border-studio-border bg-studio-bg p-3 text-xs"><p className="font-mono text-studio-muted">{lastInvoice?.id} · {lastInvoice?.reference}</p><div className="mt-2 flex justify-between"><span>{lastInvoice?.customer}</span><StatusPill status={lastInvoice?.status ?? "settled"} /></div><div className="mt-2 flex justify-between border-t border-studio-border pt-2 font-semibold"><span>Invoice total</span><span className="text-studio-lime">{formatINR(lastInvoice?.amountPaise ?? 0)}</span></div></div><DialogFooter className="studio-dialog-footer border-0 bg-transparent p-0"><Button onClick={() => setSuccessOpen(false)} className="studio-primary-button h-9 w-full text-xs">Done</Button></DialogFooter></DialogContent></Dialog>
  </div>;
}

function ProductButton({ product, add }: { product: PosProduct; add: () => void }) {
  const Icon = productIcons[product.icon] ?? ShoppingBag;
  return <button type="button" onClick={add} className="group flex min-h-[112px] flex-col items-start justify-between rounded-xl border border-studio-border bg-studio-bg/60 p-3 text-left transition hover:border-studio-lime/40 hover:bg-studio-lime/[.035] active:scale-[.99]"><span className="flex w-full items-start justify-between"><span className="grid size-8 place-items-center rounded-lg bg-studio-raised text-studio-muted transition group-hover:bg-studio-lime/10 group-hover:text-studio-lime"><Icon size={15} /></span><span className="rounded-md border border-studio-border px-1.5 py-0.5 text-xs text-studio-muted">{product.stock} left</span></span><span className="mt-3 block min-w-0"><span className="block truncate text-xs font-semibold">{product.name}</span><span className="mt-1 block font-heading text-xs font-semibold text-studio-lime">{formatINR(product.pricePaise)}</span></span></button>;
}

const manualSchema = z.object({ customer: z.string().trim().min(2, "Enter a guest name."), amountRupees: z.coerce.number().int().min(1, "Enter a whole-rupee amount."), reference: z.string().trim().min(3, "Enter the UPI reference shown by the guest."), });
type ManualFormInput = z.input<typeof manualSchema>;
type ManualForm = z.output<typeof manualSchema>;
const drawerSchema = z.object({ amountRupees: z.coerce.number().int().min(0, "Enter a counted amount."), });
type DrawerFormInput = z.input<typeof drawerSchema>;
type DrawerForm = z.output<typeof drawerSchema>;

function ManualCollectionDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const addTransaction = useStudioStore((state) => state.addTransaction);
  const form = useForm<ManualFormInput, unknown, ManualForm>({ resolver: zodResolver(manualSchema), defaultValues: { customer: "Walk-in guest", amountRupees: 0, reference: "" } });
  function submit(values: ManualForm) {
    addTransaction({ customer: values.customer, method: "upi-manual", amountPaise: values.amountRupees * 100, reference: values.reference, kind: "manual", status: "settled" });
    onOpenChange(false);
    form.reset({ customer: "Walk-in guest", amountRupees: 0, reference: "" });
  }
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="studio-dialog max-w-[460px]"><DialogHeader><DialogTitle className="font-heading text-base">Record manual UPI collection</DialogTitle><DialogDescription className="text-xs leading-5 text-studio-muted">Only record a transfer after the guest shows a successful payment in their UPI app.</DialogDescription></DialogHeader><form onSubmit={form.handleSubmit(submit)} className="space-y-3"><div className="space-y-1.5"><Label htmlFor="manual-customer" className="text-xs text-studio-muted">Guest / customer</Label><Input id="manual-customer" {...form.register("customer")} className="studio-input h-9 text-xs" />{form.formState.errors.customer ? <p className="text-xs text-studio-danger">{form.formState.errors.customer.message}</p> : null}</div><div className="space-y-1.5"><Label htmlFor="manual-amount" className="text-xs text-studio-muted">Amount (₹)</Label><Input id="manual-amount" type="number" step={1} min={1} {...form.register("amountRupees", { valueAsNumber: true })} className="studio-input h-9 text-xs" />{form.formState.errors.amountRupees ? <p className="text-xs text-studio-danger">{form.formState.errors.amountRupees.message}</p> : null}</div><div className="space-y-1.5"><Label htmlFor="manual-reference" className="text-xs text-studio-muted">UPI reference / UTR</Label><Input id="manual-reference" {...form.register("reference")} placeholder="e.g. 4123 9876 0231" className="studio-input h-9 text-xs" />{form.formState.errors.reference ? <p className="text-xs text-studio-danger">{form.formState.errors.reference.message}</p> : null}</div><div className="rounded-lg border border-studio-warning/20 bg-studio-warning/[.045] p-2.5 text-xs leading-4 text-studio-muted">Frontend demo only. This does not verify a UPI transfer or create a financial record outside this browser session.</div><DialogFooter className="studio-dialog-footer flex-row justify-end gap-2 border-0 bg-transparent p-0"><Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="studio-secondary-button h-9 text-xs">Cancel</Button><Button type="submit" className="studio-primary-button h-9 gap-2 text-xs"><Check size={13} /> Record collection</Button></DialogFooter></form></DialogContent></Dialog>;
}

function DrawerDialog({ open, onOpenChange, mode }: { open: boolean; onOpenChange: (open: boolean) => void; mode: "open" | "close" }) {
  const register = useStudioStore((state) => state.register);
  const openRegister = useStudioStore((state) => state.openRegister);
  const closeRegister = useStudioStore((state) => state.closeRegister);
  const form = useForm<DrawerFormInput, unknown, DrawerForm>({ resolver: zodResolver(drawerSchema), defaultValues: { amountRupees: mode === "open" ? 2000 : Math.round(register.expectedCashPaise / 100) } });
  function submit(values: DrawerForm) {
    const amountPaise = values.amountRupees * 100;
    if (mode === "open") openRegister(amountPaise); else closeRegister(amountPaise);
    onOpenChange(false);
    form.reset({ amountRupees: mode === "open" ? 2000 : Math.round(register.expectedCashPaise / 100) });
  }
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="studio-dialog max-w-[420px]"><DialogHeader><DialogTitle className="font-heading text-base">{mode === "open" ? "Open cash drawer" : "Close and reconcile"}</DialogTitle><DialogDescription className="text-xs leading-5 text-studio-muted">{mode === "open" ? "Record the opening float for this shift." : "Count the cash in the drawer and compare it with the expected balance."}</DialogDescription></DialogHeader><form onSubmit={form.handleSubmit(submit)} className="space-y-3"><div className="space-y-1.5"><Label htmlFor="drawer-count" className="text-xs text-studio-muted">{mode === "open" ? "Opening cash (₹)" : "Counted cash (₹)"}</Label><Input id="drawer-count" type="number" min={0} step={1} {...form.register("amountRupees", { valueAsNumber: true })} className="studio-input h-10 text-sm" />{form.formState.errors.amountRupees ? <p className="text-xs text-studio-danger">{form.formState.errors.amountRupees.message}</p> : null}</div>{mode === "close" ? <div className="flex items-center justify-between rounded-lg border border-studio-border bg-studio-bg p-3 text-xs"><span className="text-studio-muted">Expected cash</span><span className="font-semibold">{formatINR(register.expectedCashPaise)}</span></div> : null}<DialogFooter className="studio-dialog-footer flex-row justify-end gap-2 border-0 bg-transparent p-0"><Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="studio-secondary-button h-9 text-xs">Cancel</Button><Button type="submit" className="studio-primary-button h-9 text-xs">{mode === "open" ? "Open shift" : "Save closeout"}</Button></DialogFooter></form></DialogContent></Dialog>;
}

export function CashPage() {
  const transactions = useStudioStore((state) => state.transactions);
  const register = useStudioStore((state) => state.register);
  const [manualOpen, setManualOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<"open" | "close">("close");
  const today = transactions.filter((transaction) => new Date(transaction.createdAt).toDateString() === new Date(DEMO_NOW).toDateString());
  const cashCollected = today.filter((item) => item.method === "cash").reduce((sum, item) => sum + item.amountPaise, 0);
  const upiCollected = today.filter((item) => item.method === "upi-manual").reduce((sum, item) => sum + item.amountPaise, 0);
  const columns: ColumnDef<Transaction, unknown>[] = [
    { accessorKey: "createdAt", header: "Time", cell: ({ row }) => <span className="font-mono text-xs text-studio-muted">{formatClock(row.original.createdAt)}</span> },
    { accessorKey: "reference", header: "Reference", cell: ({ row }) => <span className="font-mono text-xs">{row.original.reference}</span> },
    { accessorKey: "customer", header: "Guest", cell: ({ row }) => <span className="font-medium">{row.original.customer}</span> },
    { accessorKey: "method", header: "Tender", cell: ({ row }) => <span className="text-studio-muted">{methodLabel[row.original.method]}</span> },
    { accessorKey: "amountPaise", header: "Amount", cell: ({ row }) => <CurrencyText amountPaise={row.original.amountPaise} className="font-semibold" /> },
    { accessorKey: "kind", header: "Source", cell: ({ row }) => <span className="text-studio-muted">{transactionTypeLabel[row.original.kind]}</span> },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <StatusPill status={row.original.status} /> },
  ];

  return <div><PageHeader title="Cash register" description="Record collections clearly, verify UPI by hand and reconcile the drawer at close." eyebrow="Daily close · Bandra Arena" actions={register.isOpen ? <span className="studio-badge studio-badge-lime"><span className="studio-live-dot" />Shift open</span> : <span className="studio-badge studio-badge-warning">Shift closed</span>} />
    <div className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4"><MetricCard label="Expected drawer" value={formatINR(register.expectedCashPaise)} detail={`Opening float ${formatINR(register.openingCashPaise)}`} icon={Banknote} /><MetricCard label="Cash collected" value={formatINR(cashCollected)} detail="Today's settled cash transactions" accent="violet" icon={WalletCards} /><MetricCard label="Manual UPI" value={formatINR(upiCollected)} detail="Staff verified · no gateway" accent="cyan" icon={CheckCircle2} /><MetricCard label="Shift state" value={register.isOpen ? "Open" : "Closed"} detail={register.openedAt ? `Since ${formatClock(register.openedAt)}` : "Not yet opened"} accent={register.isOpen ? "lime" : "warning"} icon={Clock3} /></div>
    <div className="mb-5 grid gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(280px,.7fr)]">
      <Panel><div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><SectionTitle title="Shift reconciliation" detail="Counted cash compared with the expected cash drawer." /><p className="mt-2 text-xs leading-4 text-studio-muted">Expected drawer = opening float + settled cash receipts. UPI and simulated online payments stay outside the cash count.</p></div><div className="flex flex-wrap gap-2">{register.isOpen ? <><Button onClick={() => setManualOpen(true)} variant="outline" className="studio-secondary-button h-9 gap-1.5 text-xs"><Check size={13} /> Manual UPI</Button><Button onClick={() => { setDrawerMode("close"); setDrawerOpen(true); }} className="studio-primary-button h-9 gap-1.5 text-xs"><Banknote size={13} /> Close register</Button></> : <Button onClick={() => { setDrawerMode("open"); setDrawerOpen(true); }} className="studio-primary-button h-9 gap-1.5 text-xs"><Plus size={13} /> Open new shift</Button>}</div></div>
        <div className="mt-4 grid gap-2 sm:grid-cols-3"><div className="rounded-lg border border-studio-border bg-studio-bg p-3"><p className="text-xs text-studio-muted">Opening float</p><p className="mt-1 font-heading text-lg font-semibold">{formatINR(register.openingCashPaise)}</p></div><div className="rounded-lg border border-studio-border bg-studio-bg p-3"><p className="text-xs text-studio-muted">Expected cash</p><p className="mt-1 font-heading text-lg font-semibold text-studio-lime">{formatINR(register.expectedCashPaise)}</p></div><div className="rounded-lg border border-studio-border bg-studio-bg p-3"><p className="text-xs text-studio-muted">Last variance</p><p className={cn("mt-1 font-heading text-lg font-semibold", register.lastVariancePaise === null ? "text-studio-muted" : register.lastVariancePaise === 0 ? "text-studio-success" : "text-studio-warning")}>{register.lastVariancePaise === null ? "Not closed" : formatINR(register.lastVariancePaise)}</p></div></div>
      </Panel>
      <Panel className="border-studio-violet/20 bg-studio-surface"><span className="grid size-8 place-items-center rounded-lg bg-studio-violet/15 text-studio-violet"><ShieldCheck size={15} /></span><h2 className="mt-3 font-heading text-sm font-semibold">UPI verification checklist</h2><ol className="mt-2 space-y-2 text-xs leading-4 text-studio-muted"><li className="flex gap-2"><span className="font-mono text-studio-violet">01</span> Ask the guest to complete the transfer in their own UPI app.</li><li className="flex gap-2"><span className="font-mono text-studio-violet">02</span> Check the success state, amount and recipient name.</li><li className="flex gap-2"><span className="font-mono text-studio-violet">03</span> Enter the reference only after manual verification.</li></ol><p className="mt-3 border-t border-studio-border pt-2 text-xs text-studio-muted">Demo records do not verify funds or create production financial records.</p></Panel>
    </div>
    {register.lastCountedPaise !== null ? <Panel className="mb-5 border-studio-border bg-studio-surface"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-semibold">Most recent day-end close</p><p className="mt-1 text-xs text-studio-muted">Expected {formatINR(register.expectedCashPaise)} · Counted {formatINR(register.lastCountedPaise)}</p></div><StatusPill status={register.lastVariancePaise === 0 ? "settled" : "warning"} label={register.lastVariancePaise === 0 ? "Balanced" : `Variance ${formatINR(register.lastVariancePaise ?? 0)}`} /></div></Panel> : null}
    <Panel padding={false}><div className="px-4 pt-4 sm:px-5"><SectionTitle title="Today's transaction ledger" detail="Every simulated tender recorded in this browser session." /></div><DataTable data={today} columns={columns} searchPlaceholder="Search guest or reference…" emptyTitle="No collections yet" emptyDescription="POS payments and manually verified UPI collections will appear here." /></Panel>
    <ManualCollectionDialog open={manualOpen} onOpenChange={setManualOpen} /><DrawerDialog key={`${drawerMode}-${drawerOpen}`} open={drawerOpen} onOpenChange={setDrawerOpen} mode={drawerMode} />
  </div>;
}

"use client";

import { useState } from "react";
import { BookOpen, Check, Coffee, Minus, Plus, ReceiptText, ShieldAlert, ShoppingBag, Smartphone, Trash2 } from "lucide-react";
import { Badge } from "@nexus/ui/components/ui/badge";
import { Button } from "@nexus/ui/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@nexus/ui/components/ui/dialog";
import { Input } from "@nexus/ui/components/ui/input";
import { Label } from "@nexus/ui/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@nexus/ui/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@nexus/ui/components/ui/tabs";
import { CurrencyText, EmptyState, PageHeader, Panel, SectionTitle, StatusPill } from "@/components/studio/studio-ui";
import { formatINR, methodLabel, type PaymentMethod } from "@/lib/studio-data";
import { cartAmounts, recordSplitPayment, useStudioStore } from "@/lib/studio-store";

export function PosPage() {
  const products = useStudioStore((state) => state.products);
  const cart = useStudioStore((state) => state.cart);
  const sessions = useStudioStore((state) => state.sessions);
  const khataAccounts = useStudioStore((state) => state.khataAccounts);
  const addProduct = useStudioStore((state) => state.addCartProduct);
  const setQuantity = useStudioStore((state) => state.setCartQuantity);
  const clearCart = useStudioStore((state) => state.clearCart);
  const attachCartToSession = useStudioStore((state) => state.attachCartToSession);
  const addProductItem = useStudioStore((state) => state.addProductItem);
  const updateProductStock = useStudioStore((state) => state.updateProductStock);
  const chargeToKhata = useStudioStore((state) => state.chargeToKhata);
  const settleKhata = useStudioStore((state) => state.settleKhata);
  const addTransaction = useStudioStore((state) => state.addTransaction);
  const setToast = useStudioStore((state) => state.setToast);

  const [category, setCategory] = useState<"all" | "Drinks" | "Snacks" | "Merch">("all");
  const [customer, setCustomer] = useState("Walk-in guest");
  const [method, setMethod] = useState<PaymentMethod>("upi-manual");
  const [targetSessionId, setTargetSessionId] = useState(sessions.find((s) => s.status !== "completed")?.id ?? "");
  const [selectedKhataId, setSelectedKhataId] = useState(khataAccounts[0]?.id ?? "");
  const [upiRef, setUpiRef] = useState("UPI-8812K");
  const [cashRupees, setCashRupees] = useState("100");
  const [menuOpen, setMenuOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPriceRupees, setNewPriceRupees] = useState("150");
  const [newCategory, setNewCategory] = useState<"Snacks" | "Drinks" | "Merch">("Snacks");

  const activeSessions = sessions.filter((s) => s.status !== "completed");
  const { subtotalPaise, taxPaise, totalPaise } = cartAmounts(cart, products);
  const filteredProducts = products.filter((item) => category === "all" || item.category === category);

  function checkoutOrder() {
    if (cart.length === 0) {
      setToast("Add food court items to collect a payment.");
      return;
    }
    if (method === "split") {
      const cashPaise = Math.round((Number(cashRupees) || 0) * 100);
      const upiPaise = totalPaise - cashPaise;
      const tx = recordSplitPayment(cashPaise, upiPaise, upiRef, customer);
      if (!tx) {
        setToast("Cash portion cannot exceed total order amount.");
        return;
      }
      clearCart();
      return;
    }
    addTransaction({
      customer,
      method,
      amountPaise: totalPaise,
      kind: "pos",
      reference: method === "upi-manual" ? upiRef : undefined,
    });
    clearCart();
  }

  function saveNewMenuItem() {
    if (!newName.trim()) return;
    addProductItem({
      name: newName.trim(),
      category: newCategory,
      pricePaise: Math.max(20, Math.round(Number(newPriceRupees) || 100)) * 100,
      stock: 20,
      icon: "snack",
    });
    setNewName("");
    setMenuOpen(false);
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Food Court, Session Tab & Khata"
        title="Food court menu & billing"
        description="Serve snacks & drinks, attach orders straight onto a player's active gaming bill, split cash/UPI tenders, or log verified Khata tabs."
        actions={
          <Button variant="outline" onClick={() => setMenuOpen(true)} className="studio-secondary-button min-h-11 gap-2 text-xs sm:min-h-9">
            <Plus size={14} /> Add menu item
          </Button>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_390px]">
        <div className="space-y-4">
          <Panel>
            <Tabs value={category} onValueChange={(value) => setCategory(value as typeof category)}>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-studio-border pb-3">
                <SectionTitle title="Menu catalog & live stock" detail="Tap a card to add to ticket or adjust counter stock." />
                <TabsList className="studio-tabs">
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="Snacks">Snacks</TabsTrigger>
                  <TabsTrigger value="Drinks">Drinks</TabsTrigger>
                  <TabsTrigger value="Merch">Merch</TabsTrigger>
                </TabsList>
              </div>
              <TabsContent value={category} className="mt-0">
                <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                  {filteredProducts.map((item) => (
                    <div key={item.id} className="flex flex-col justify-between rounded-xl border border-studio-border bg-studio-bg/60 p-3.5">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-sm font-semibold text-studio-fg">{item.name}</span>
                          <Badge className="studio-badge studio-badge-cyan font-mono">{item.category}</Badge>
                        </div>
                        <p className="mt-1.5 font-mono text-base font-semibold text-studio-lime">{formatINR(item.pricePaise)}</p>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-studio-border/80 pt-2.5">
                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            variant="outline"
                            aria-label={`Decrease stock for ${item.name}`}
                            onClick={() => updateProductStock(item.id, -1)}
                            className="studio-secondary-button size-11 px-0 text-xs sm:size-9"
                          >
                            <Minus size={12} />
                          </Button>
                          <span className="min-w-12 text-center font-mono text-xs text-studio-muted">{item.stock} left</span>
                          <Button
                            type="button"
                            variant="outline"
                            aria-label={`Increase stock for ${item.name}`}
                            onClick={() => updateProductStock(item.id, 1)}
                            className="studio-secondary-button size-11 px-0 text-xs sm:size-9"
                          >
                            <Plus size={12} />
                          </Button>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => addProduct(item.id)}
                          className="studio-secondary-button min-h-11 gap-1 px-3 text-xs sm:min-h-9"
                        >
                          <Coffee size={13} /> Add
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </Panel>

          <Panel>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <SectionTitle title="Customer Khata (trusted regulars tab)" detail="Pre-approved credit limits for frequent locals; clear via UPI anytime." />
              <BookOpen size={16} className="text-studio-lime" />
            </div>
            <div className="grid gap-2.5 md:grid-cols-3">
              {khataAccounts.map((acct) => (
                <div key={acct.id} className="rounded-xl border border-studio-border bg-studio-bg/60 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-studio-fg">{acct.customer}</p>
                    <Badge className={acct.balancePaise > 0 ? "studio-badge studio-badge-warning font-mono" : "studio-badge studio-badge-lime font-mono"}>
                      {acct.balancePaise > 0 ? "Due" : "Clear"}
                    </Badge>
                  </div>
                  <p className="mt-1 font-mono text-xs text-studio-muted">{acct.phone}</p>
                  <div className="mt-2.5 flex items-baseline justify-between border-t border-studio-border/80 pt-2">
                    <span className="text-xs text-studio-muted">Balance</span>
                    <CurrencyText amountPaise={acct.balancePaise} className="text-base font-semibold text-studio-fg" />
                  </div>
                  <p className="mt-0.5 font-mono text-[11px] text-studio-muted">Limit {formatINR(acct.limitPaise)}</p>
                  {acct.balancePaise > 0 ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => settleKhata(acct.id, acct.balancePaise)}
                      className="studio-secondary-button mt-3 min-h-11 w-full text-xs sm:min-h-9"
                    >
                      Clear via UPI ({formatINR(acct.balancePaise)})
                    </Button>
                  ) : null}
                </div>
              ))}
            </div>
          </Panel>
        </div>

        <Panel className="h-fit xl:sticky xl:top-20">
          <div className="flex items-center justify-between border-b border-studio-border pb-3">
            <SectionTitle title="Active bill & tender" detail="Attach to playing rig or collect right away" />
            {cart.length > 0 ? (
              <Button variant="ghost" onClick={clearCart} className="min-h-11 px-2 text-xs text-studio-muted sm:min-h-8">
                <Trash2 size={13} /> Clear
              </Button>
            ) : null}
          </div>

          {cart.length === 0 ? (
            <div className="py-4">
              <EmptyState title="Ticket is empty" detail="Select drinks or snacks from the food court menu to build a station order." icon={ShoppingBag} />
            </div>
          ) : (
            <div className="mt-3 space-y-2">
              {cart.map((line) => {
                const product = products.find((item) => item.id === line.productId);
                if (!product) return null;
                return (
                  <div key={line.productId} className="flex items-center justify-between gap-2 rounded-lg border border-studio-border bg-studio-bg/60 px-3 py-2 text-xs">
                    <div>
                      <p className="font-semibold text-studio-fg">{product.name}</p>
                      <p className="font-mono text-[11px] text-studio-muted">{formatINR(product.pricePaise)} × {line.quantity}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Button variant="outline" onClick={() => setQuantity(line.productId, line.quantity - 1)} className="studio-secondary-button size-11 px-0 sm:size-9">-</Button>
                      <span className="w-5 text-center font-mono">{line.quantity}</span>
                      <Button variant="outline" onClick={() => setQuantity(line.productId, line.quantity + 1)} className="studio-secondary-button size-11 px-0 sm:size-9">+</Button>
                    </div>
                  </div>
                );
              })}

              <div className="space-y-1.5 rounded-lg border border-studio-border bg-studio-bg p-3 font-mono text-xs">
                <div className="flex justify-between text-studio-muted"><span>Subtotal</span><span>{formatINR(subtotalPaise)}</span></div>
                <div className="flex justify-between text-studio-muted"><span>GST (18%)</span><span>{formatINR(taxPaise)}</span></div>
                <div className="flex justify-between border-t border-studio-border pt-1.5 text-sm font-semibold text-studio-lime">
                  <span>Total bill</span>
                  <span>{formatINR(totalPaise)}</span>
                </div>
              </div>
            </div>
          )}

          {activeSessions.length > 0 ? (
            <div className="mt-4 space-y-2 rounded-xl border border-studio-border bg-studio-bg/60 p-3">
              <Label className="text-xs font-medium text-studio-fg">Add to an active gaming session bill</Label>
              <div className="flex gap-2">
                <Select value={targetSessionId} onValueChange={(value) => value && setTargetSessionId(value)}>
                  <SelectTrigger aria-label="Target gaming session" className="h-11 flex-1 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="studio-popover">
                    {activeSessions.map((session) => (
                      <SelectItem key={session.id} value={session.id}>
                        {session.stationId} · {session.customer}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  variant="outline"
                  disabled={cart.length === 0 || !targetSessionId}
                  onClick={() => attachCartToSession(targetSessionId)}
                  className="studio-secondary-button min-h-11 shrink-0 text-xs"
                >
                  Attach bill
                </Button>
              </div>
            </div>
          ) : null}

          <div className="mt-4 space-y-3 border-t border-studio-border pt-4">
            <div className="space-y-1.5">
              <Label htmlFor="pos-customer" className="text-xs text-studio-muted">Customer name</Label>
              <Input id="pos-customer" value={customer} onChange={(e) => setCustomer(e.target.value)} className="h-11 text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-studio-muted">Collect payment method</Label>
              <Select value={method} onValueChange={(value) => value && setMethod(value as PaymentMethod)}>
                <SelectTrigger className="h-11 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="studio-popover">
                  {(["upi-manual", "cash", "split", "online"] as const).map((item) => (
                    <SelectItem key={item} value={item}>
                      {methodLabel[item]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {method === "split" ? (
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label htmlFor="split-cash" className="text-[11px] text-studio-muted">Cash portion (₹)</Label>
                  <Input id="split-cash" type="number" value={cashRupees} onChange={(e) => setCashRupees(e.target.value)} className="h-11 font-mono text-xs" />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="split-upi" className="text-[11px] text-studio-muted">UPI ref</Label>
                  <Input id="split-upi" value={upiRef} onChange={(e) => setUpiRef(e.target.value)} className="h-11 font-mono text-xs" />
                </div>
              </div>
            ) : null}
            <Button onClick={checkoutOrder} className="studio-primary-button min-h-11 w-full gap-2 text-xs">
              <ReceiptText size={14} /> Collect {formatINR(totalPaise)} now
            </Button>
            {cart.length > 0 && khataAccounts.length > 0 ? (
              <div className="flex gap-2">
                <Select value={selectedKhataId} onValueChange={(value) => value && setSelectedKhataId(value)}>
                  <SelectTrigger aria-label="Select Khata customer" className="h-11 flex-1 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="studio-popover">
                    {khataAccounts.map((acct) => (
                      <SelectItem key={acct.id} value={acct.id}>
                        Khata · {acct.customer}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => chargeToKhata(selectedKhataId, totalPaise, `${cart.length} snack line(s)`)}
                  className="studio-secondary-button min-h-11 text-xs"
                >
                  Put on Khata
                </Button>
              </div>
            ) : null}
          </div>
        </Panel>
      </div>

      <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
        <DialogContent className="studio-dialog sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">Add food court menu item</DialogTitle>
            <DialogDescription>Immediately appears in counter POS and station snack attach menus.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1.5">
              <Label htmlFor="menu-name">Item name</Label>
              <Input id="menu-name" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Peri-peri fries" className="h-11" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select value={newCategory} onValueChange={(v) => v && setNewCategory(v as typeof newCategory)}>
                  <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                  <SelectContent className="studio-popover">
                    <SelectItem value="Snacks">Snacks</SelectItem>
                    <SelectItem value="Drinks">Drinks</SelectItem>
                    <SelectItem value="Merch">Merch</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="menu-price">Price (₹)</Label>
                <Input id="menu-price" type="number" value={newPriceRupees} onChange={(e) => setNewPriceRupees(e.target.value)} className="h-11 font-mono" />
              </div>
            </div>
          </div>
          <DialogFooter className="studio-dialog-footer gap-2">
            <Button variant="outline" onClick={() => setMenuOpen(false)} className="studio-secondary-button min-h-11 sm:min-h-9">Cancel</Button>
            <Button onClick={saveNewMenuItem} className="studio-primary-button min-h-11 sm:min-h-9">Save menu item</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function CashPage() {
  const register = useStudioStore((state) => state.register);
  const transactions = useStudioStore((state) => state.transactions);
  const cashLeakFlags = useStudioStore((state) => state.cashLeakFlags);
  const reviewLeakFlag = useStudioStore((state) => state.reviewCashLeakFlag);
  const openRegister = useStudioStore((state) => state.openRegister);
  const closeRegister = useStudioStore((state) => state.closeRegister);
  const addTransaction = useStudioStore((state) => state.addTransaction);

  const [countedRupees, setCountedRupees] = useState(String(Math.round(register.expectedCashPaise / 100)));
  const [openingRupees, setOpeningRupees] = useState("2000");
  const [upiCustomer, setUpiCustomer] = useState("");
  const [upiAmount, setUpiAmount] = useState("300");
  const [upiRef, setUpiRef] = useState("");

  const flaggedTotalPaise = cashLeakFlags.filter((f) => f.status === "flagged").reduce((sum, f) => sum + f.impactPaise, 0);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Cash Control & Owner Sight · Priority 03"
        title="Cash drawer & staff leak flags"
        description="Catch cash pilferage fast: log drawer float, record verified counter UPI references, and flag suspicious voids, >20% discounts and manual time edits per staff member."
        actions={
          <Badge className={flaggedTotalPaise > 0 ? "studio-badge studio-badge-warning font-mono" : "studio-badge studio-badge-lime font-mono"}>
            {cashLeakFlags.filter((f) => f.status === "flagged").length} unreviewed flags ({formatINR(flaggedTotalPaise)})
          </Badge>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <SectionTitle title="Shift cash drawer" detail="Expected cash tracks opening float + cash receipts." />
            <StatusPill status={register.isOpen ? "active" : "paused"} label={register.isOpen ? "Drawer open" : "Shift closed"} />
          </div>
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-studio-border bg-studio-bg/60 p-3.5 font-mono text-xs">
            <div>
              <span className="block text-studio-muted">Opening float</span>
              <strong className="mt-1 block text-base text-studio-fg">{formatINR(register.openingCashPaise)}</strong>
            </div>
            <div>
              <span className="block text-studio-muted">Expected drawer</span>
              <strong className="mt-1 block text-base text-studio-lime">{formatINR(register.expectedCashPaise)}</strong>
            </div>
          </div>

          {register.isOpen ? (
            <div className="space-y-2.5">
              <Label htmlFor="counted-cash" className="text-xs text-studio-muted">
                Counted drawer cash at shift close (₹)
              </Label>
              <div className="flex gap-2">
                <Input
                  id="counted-cash"
                  type="number"
                  value={countedRupees}
                  onChange={(e) => setCountedRupees(e.target.value)}
                  className="h-11 flex-1 font-mono"
                />
                <Button
                  onClick={() => closeRegister(Math.max(0, Math.round(Number(countedRupees) || 0)) * 100)}
                  className="studio-primary-button min-h-11 shrink-0 px-4 text-xs"
                >
                  Close shift &amp; reconcile
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <Label htmlFor="open-cash" className="text-xs text-studio-muted">
                New shift opening float (₹)
              </Label>
              <div className="flex gap-2">
                <Input
                  id="open-cash"
                  type="number"
                  value={openingRupees}
                  onChange={(e) => setOpeningRupees(e.target.value)}
                  className="h-11 flex-1 font-mono"
                />
                <Button
                  onClick={() => openRegister(Math.max(0, Math.round(Number(openingRupees) || 0)) * 100)}
                  className="studio-primary-button min-h-11 shrink-0 px-4 text-xs"
                >
                  Open shift register
                </Button>
              </div>
            </div>
          )}
        </Panel>

        <Panel className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <SectionTitle title="Record counter manual UPI" detail="Log direct café QR payments with UTR so staff cannot leave bills unmarked." />
            <Smartphone size={16} className="text-studio-cyan" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="upi-cust" className="text-xs text-studio-muted">Guest name</Label>
              <Input id="upi-cust" value={upiCustomer} onChange={(e) => setUpiCustomer(e.target.value)} placeholder="e.g. Kabir Rao" className="h-11 text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="upi-amt" className="text-xs text-studio-muted">Amount (₹)</Label>
              <Input id="upi-amt" type="number" value={upiAmount} onChange={(e) => setUpiAmount(e.target.value)} className="h-11 font-mono text-xs" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="upi-utr" className="text-xs text-studio-muted">UTR / UPI reference</Label>
            <div className="flex gap-2">
              <Input id="upi-utr" value={upiRef} onChange={(e) => setUpiRef(e.target.value)} placeholder="e.g. UTR42910824" className="h-11 flex-1 font-mono text-xs" />
              <Button
                variant="outline"
                onClick={() => {
                  addTransaction({
                    customer: upiCustomer.trim() || "Counter guest",
                    method: "upi-manual",
                    amountPaise: Math.max(10, Math.round(Number(upiAmount) || 300)) * 100,
                    kind: "manual",
                    reference: upiRef.trim() || undefined,
                  });
                  setUpiCustomer("");
                  setUpiRef("");
                }}
                className="studio-secondary-button min-h-11 shrink-0 text-xs"
              >
                Verify UPI
              </Button>
            </div>
          </div>
        </Panel>
      </div>

      <Panel>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <SectionTitle
            title="Cash-leak flags by staff member"
            detail="Automatic exception log sent to owner WhatsApp on counter voids, heavy discounts (>20%), manual time edits and drawer shorts."
          />
          <ShieldAlert size={16} className="text-studio-warning" />
        </div>
        <div className="space-y-2.5">
          {cashLeakFlags.map((flag) => (
            <div
              key={flag.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-studio-border bg-studio-bg/60 p-3.5"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-studio-fg">{flag.staffName}</span>
                  <Badge className="studio-badge studio-badge-violet">{flag.staffRole}</Badge>
                  <Badge className={flag.status === "flagged" ? "studio-badge studio-badge-danger" : "studio-badge studio-badge-lime"}>
                    {flag.category} · {flag.status}
                  </Badge>
                </div>
                <p className="mt-1 text-xs leading-5 text-studio-muted">{flag.detail}</p>
              </div>
              <div className="flex items-center gap-3">
                <CurrencyText amountPaise={flag.impactPaise} className="text-sm font-semibold text-studio-warning" />
                {flag.status === "flagged" ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => reviewLeakFlag(flag.id)}
                    className="studio-secondary-button min-h-11 gap-1.5 text-xs sm:min-h-9"
                  >
                    <Check size={13} /> Mark reviewed
                  </Button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel>
        <SectionTitle title="Recent drawer entries" detail="Latest settled counter cash & manual UPI records" />
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {transactions.slice(0, 6).map((tx) => (
            <div key={tx.id} className="flex items-center justify-between rounded-lg border border-studio-border bg-studio-bg/50 px-3 py-2.5 text-xs">
              <div>
                <p className="font-semibold text-studio-fg">{tx.customer}</p>
                <p className="font-mono text-[11px] text-studio-muted">{tx.reference} · {methodLabel[tx.method]}</p>
              </div>
              <CurrencyText amountPaise={tx.amountPaise} className="font-semibold text-studio-fg" />
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

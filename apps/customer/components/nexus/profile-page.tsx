"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, Check, ChevronRight, Edit3, Gamepad2, Heart, MapPin, ShieldCheck, Sun, Trash2, Trophy } from "lucide-react";
import { Button } from "@nexus/ui/components/ui/button";
import { Card } from "@nexus/ui/components/ui/card";
import { Input } from "@nexus/ui/components/ui/input";
import { Switch } from "@nexus/ui/components/ui/switch";
import { ArenaImage, EmptyState, SectionHeading, arenas } from "@/components/nexus/nexus-ui";
import { useNexus } from "@/components/nexus/nexus-provider";
import { ExperiencePreferences } from "@nexus/experience/components/experience/experience-preferences";
import { formatINR } from "@/lib/nexus-data";
import { triggerCustomerFeedback } from "@nexus/experience/lib/customer-feedback";

const favoriteGames = [
  { name: "Valorant", genre: "Tactical shooter", image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=700&q=80" },
  { name: "EA SPORTS FC 26", genre: "Sports", image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=700&q=80" },
  { name: "Apex Legends", genre: "Battle royale", image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=700&q=80" },
];

export function ProfilePage() {
  const router = useRouter();
  const { bookings, favorites, toggleFavorite, selectArena, notify, theme, setTheme } = useNexus();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("Aarav Mehta");
  const [draftName, setDraftName] = useState(name);
  const [reminders, setReminders] = useState(true);
  const [news, setNews] = useState(false);
  const savedArenas = useMemo(() => arenas.filter((arena) => favorites.includes(arena.id)), [favorites]);
  const recentBookings = bookings.slice(0, 2);

  function saveProfile() {
    const next = draftName.trim();
    if (!next) return;
    setName(next);
    setIsEditing(false);
    triggerCustomerFeedback("profile-success");
    notify("Your profile has been updated.");
  }

  return (
    <div className="space-y-8 sm:space-y-10">
      <section className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="relative h-36 sm:h-44">
          <ArenaImage
            src="https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1800&q=88"
            alt="Esports stage lighting"
            overlay
            className="h-full w-full"
          />
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-card to-transparent" />
        </div>
        <div className="px-4 pb-5 sm:px-6 sm:pb-6">
          <div className="-mt-10 flex flex-wrap items-end justify-between gap-4">
            <div className="flex min-w-0 items-end gap-4">
              <div className="relative z-10 grid size-20 shrink-0 place-items-center rounded-xl border-4 border-card bg-muted font-heading text-2xl font-semibold text-foreground sm:size-24">
                AM
              </div>
              <div className="min-w-0 pb-1">
                <p className="text-xs font-medium text-primary">Player profile</p>
                <h1 className="truncate font-heading text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">{name}</h1>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <MapPin size={14} strokeWidth={1.75} className="text-primary" /> Mumbai, India <span className="mx-1 text-border">·</span> Member since 2024
                </p>
              </div>
            </div>
            {isEditing ? (
              <div className="flex w-full gap-2 sm:w-auto">
                <Input aria-label="Gamer name" value={draftName} onChange={(event) => setDraftName(event.target.value)} className="h-11 min-w-0 border-border bg-background sm:w-48" />
                <Button type="button" onClick={saveProfile} className="min-h-11 rounded-lg"><Check size={15} strokeWidth={1.75} /> Save</Button>
                <Button type="button" variant="outline" onClick={() => { triggerCustomerFeedback("close"); setDraftName(name); setIsEditing(false); }} className="min-h-11 rounded-lg border-border bg-background text-foreground hover:bg-muted">Cancel</Button>
              </div>
            ) : (
              <Button type="button" variant="outline" onClick={() => { triggerCustomerFeedback("open"); setIsEditing(true); }} className="min-h-11 shrink-0 rounded-lg border-border bg-background text-foreground hover:bg-muted">
                <Edit3 size={15} strokeWidth={1.75} /> Edit profile
              </Button>
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex h-7 items-center gap-1.5 rounded-md border border-primary/30 bg-primary/10 px-2.5 text-xs font-medium text-primary"><Trophy size={13} strokeWidth={1.75} /> Gold member</span>
            <span className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 font-mono text-xs text-muted-foreground"><Gamepad2 size={13} strokeWidth={1.75} /> @aaravplays</span>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { value: "128", label: "Hours played" },
          { value: "36", label: "Arena sessions" },
          { value: "72%", label: "Win rate" },
          { value: "14", label: "Squad nights" },
        ].map(({ value, label }) => (
          <Card key={label} className="rounded-xl border-border bg-card p-4 ring-0 sm:p-5">
            <p className="text-xs font-medium text-muted-foreground">{label}</p>
            <p className="mt-2 font-heading text-2xl font-semibold tabular-nums sm:text-3xl">{value}</p>
          </Card>
        ))}
      </section>

      <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.85fr)]">
        <div className="space-y-8">
          <section>
            <SectionHeading title="Saved arenas" detail="Your go-to venues for a session" href="/explore" />
            {savedArenas.length ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {savedArenas.map((arena) => (
                  <Card key={arena.id} className="group flex flex-row items-center gap-3 rounded-xl border-border bg-card p-3 ring-0">
                    <ArenaImage src={arena.image} alt={arena.name} className="h-20 w-24 shrink-0 rounded-lg" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-heading text-sm font-semibold">{arena.name}</p>
                      <p className="mt-1 truncate text-xs text-muted-foreground">{arena.neighborhood}</p>
                      <p className="mt-1.5 font-mono text-xs font-semibold tabular-nums text-primary">{formatINR(arena.price)}<span className="font-sans font-normal text-muted-foreground"> / hr</span></p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <button type="button" onClick={() => { toggleFavorite(arena.id); triggerCustomerFeedback("favorite-remove"); }} aria-label={"Remove " + arena.name + " from saved arenas"} className="grid size-11 place-items-center rounded-lg text-primary hover:bg-primary/10"><Heart size={16} strokeWidth={1.75} fill="currentColor" /></button>
                      <button type="button" onClick={() => { selectArena(arena.id); triggerCustomerFeedback("navigation"); router.push("/bookings"); }} className="grid size-11 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-primary" aria-label={"Book " + arena.name}><ChevronRight size={16} strokeWidth={1.75} /></button>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <EmptyState title="No saved arenas yet" description="Save an arena you like and it will appear here" action={<Button type="button" onClick={() => router.push("/explore")} className="mt-4 min-h-11 rounded-lg">Explore arenas</Button>} />
            )}
          </section>

          <section>
            <SectionHeading title="Recent sessions" detail="The last venues you played" href="/bookings" />
            {recentBookings.length ? (
              <div className="space-y-3">
                {recentBookings.map((booking) => (
                  <Card key={booking.id} className="flex flex-row items-center gap-3 rounded-xl border-border bg-card p-3 ring-0 sm:gap-4 sm:p-4">
                    <ArenaImage src={arenas.find((arena) => arena.id === booking.arenaId)?.image ?? arenas[0].image} alt={booking.arenaName} className="size-16 shrink-0 rounded-lg sm:size-20" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate font-heading text-sm font-semibold">{booking.arenaName}</p>
                        <span className={"rounded-md px-2 py-0.5 text-xs font-medium capitalize " + (booking.status === "upcoming" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground")}>{booking.status}</span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">{booking.date} · {booking.time} · {booking.duration} hrs · {booking.station}</p>
                    </div>
                    <p className="shrink-0 font-mono text-sm font-semibold tabular-nums text-primary">{formatINR(booking.total)}</p>
                  </Card>
                ))}
              </div>
            ) : <EmptyState title="No sessions yet" description="Book your first station to build your arena history" action={<Button onClick={() => router.push("/explore")} className="mt-4 min-h-11 rounded-lg">Find an arena</Button>} />}
          </section>
        </div>

        <div className="space-y-8">
          <section>
            <SectionHeading title="Favourite games" detail="Titles you return to" />
            <div className="grid grid-cols-3 gap-3">
              {favoriteGames.map((game) => (
                <button key={game.name} type="button" onClick={() => { triggerCustomerFeedback("navigation"); router.push("/explore"); }} className="group min-w-0 overflow-hidden rounded-xl border border-border bg-card text-left transition-colors hover:border-primary/40">
                  <ArenaImage src={game.image} alt={game.name + " artwork"} overlay className="aspect-[0.95]" />
                  <span className="block p-3">
                    <span className="block truncate font-heading text-xs font-semibold sm:text-sm">{game.name}</span>
                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">{game.genre}</span>
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section>
            <SectionHeading title="Milestones" detail="Progress across your bookings" onClick={() => { triggerCustomerFeedback("notification"); notify("You’ve unlocked 3 of 4 milestones."); }} />
            <div className="grid grid-cols-2 gap-3">
              {[
                { title: "First booking", detail: "Completed first arena slot", active: true },
                { title: "Squad host", detail: "10 group bookings", active: true },
                { title: "Late night", detail: "Played after midnight", active: true },
                { title: "Regular", detail: "50 arena sessions", active: false },
              ].map(({ title, detail, active }) => (
                <div key={title} className={"rounded-xl border p-3.5 " + (active ? "border-primary/30 bg-primary/[0.05]" : "border-border/70 bg-muted/25")}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold">{title}</p>
                    <span className={"size-2 shrink-0 rounded-full " + (active ? "bg-primary" : "bg-muted-foreground/40")} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <SectionHeading title="Account settings" detail="Appearance and notifications" />
            <Card className="divide-y divide-border rounded-xl border-border bg-card px-4 ring-0 sm:px-5">
              <SettingRow icon={<Bell size={16} strokeWidth={1.75} />} title="Booking reminders" description="Heads-up before your session starts" checked={reminders} onCheckedChange={(enabled) => { triggerCustomerFeedback("settings-toggle"); setReminders(enabled); }} />
              <SettingRow icon={<Gamepad2 size={16} strokeWidth={1.75} />} title="Arena updates" description="New venues and events near you" checked={news} onCheckedChange={(enabled) => { triggerCustomerFeedback("settings-toggle"); setNews(enabled); }} />
              <SettingRow icon={<Sun size={16} strokeWidth={1.75} />} title="Light appearance" description="Use the warm ivory theme in this browser" checked={theme === "light"} onCheckedChange={(enabled) => { triggerCustomerFeedback("settings-toggle"); setTheme(enabled ? "light" : "dark"); }} />
              <Link
                href="/privacy"
                className="flex min-h-16 w-full items-center gap-3 text-left transition-colors hover:text-primary"
              >
                <span className="grid size-8 place-items-center rounded-lg bg-muted text-muted-foreground">
                  <ShieldCheck size={16} strokeWidth={1.75} />
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-medium">Privacy and security</span>
                  <span className="mt-0.5 block text-[13px] text-muted-foreground">
                    DPDP consent notice, data export &amp; nominee rights
                  </span>
                </span>
                <ChevronRight size={16} strokeWidth={1.75} className="text-muted-foreground" />
              </Link>
              <Link
                href="/delete-account"
                className="flex min-h-16 w-full items-center gap-3 text-left text-[#F87171] transition-colors hover:text-[#F87171]/85"
              >
                <span className="grid size-8 place-items-center rounded-lg bg-[#F87171]/12 text-[#F87171]">
                  <Trash2 size={16} strokeWidth={1.75} />
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-semibold">Delete my account &amp; data</span>
                  <span className="mt-0.5 block text-[13px] text-muted-foreground">
                    Erase local data &amp; submit a DPDP erasure request
                  </span>
                </span>
                <ChevronRight size={16} strokeWidth={1.75} />
              </Link>
            </Card>
            <div className="mt-4"><ExperiencePreferences /></div>
          </section>
        </div>
      </div>
    </div>
  );
}

function SettingRow({
  icon,
  title,
  description,
  checked,
  onCheckedChange,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex min-h-16 items-center gap-3">
      <span className="grid size-8 place-items-center rounded-lg bg-muted text-muted-foreground">{icon}</span>
      <span className="flex-1"><span className="block text-sm font-medium">{title}</span><span className="mt-0.5 block text-xs text-muted-foreground">{description}</span></span>
      <Switch aria-label={title} checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

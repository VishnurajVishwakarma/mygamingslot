"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Award, Bell, Check, ChevronRight, Clock3, Edit3, Gamepad2, Heart, MapPin, ShieldCheck, Swords, Sun, Trophy, UsersRound, Zap } from "lucide-react";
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
      <section className="relative overflow-hidden rounded-[24px] border border-white/10 bg-card">
        <ArenaImage src="https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1800&q=88" alt="Colorful esports stage lights" overlay className="!absolute inset-0 h-[190px] sm:h-[230px]" />
        <div className="relative min-h-[288px] px-4 pb-5 pt-[108px] sm:min-h-[315px] sm:px-7 sm:pt-[145px]">
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-card via-card/80 to-transparent" />
          <div className="relative flex flex-wrap items-end justify-between gap-4">
            <div className="flex min-w-0 items-end gap-3 sm:gap-4">
              <div className="grid size-[76px] shrink-0 place-items-center rounded-[24px] border-4 border-card bg-gradient-to-br from-primary via-primary/80 to-secondary font-heading text-2xl font-bold text-primary-foreground shadow-xl sm:size-[96px] sm:text-3xl">AM</div>
              <div className="min-w-0 pb-1">
                <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-primary">Your player profile</p>
                <h1 className="truncate font-heading text-2xl font-bold tracking-tight sm:text-3xl">{name}</h1>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground sm:text-sm"><MapPin size={14} className="text-primary" /> Mumbai, India <span className="mx-1 text-border">·</span> Member since 2024</p>
              </div>
            </div>
            {isEditing ? (
              <div className="flex w-full gap-2 sm:w-auto">
                <Input aria-label="Gamer name" value={draftName} onChange={(event) => setDraftName(event.target.value)} className="h-10 min-w-0 border-border bg-background sm:w-48" />
                <Button type="button" onClick={saveProfile} className="h-10 rounded-xl"><Check size={15} /> Save</Button>
                <Button type="button" variant="outline" onClick={() => { triggerCustomerFeedback("close"); setDraftName(name); setIsEditing(false); }} className="h-10 rounded-xl border-border bg-background text-foreground hover:bg-muted">Cancel</Button>
              </div>
            ) : (
              <Button type="button" variant="outline" onClick={() => { triggerCustomerFeedback("open"); setIsEditing(true); }} className="h-10 shrink-0 rounded-xl border-border bg-background/70 text-foreground hover:bg-muted">
                <Edit3 size={15} /> Edit profile
              </Button>
            )}
          </div>
          <div className="relative mt-5 flex flex-wrap gap-2">
            <span className="flex h-8 items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-3 text-xs font-semibold text-primary"><Trophy size={13} /> Gold member</span>
            <span className="flex h-8 items-center gap-1.5 rounded-full border border-white/10 bg-background/60 px-3 text-xs font-semibold text-muted-foreground"><Gamepad2 size={13} /> @aaravplays</span>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { icon: Clock3, value: "128", label: "Hours played" },
          { icon: Gamepad2, value: "36", label: "Arena sessions" },
          { icon: Swords, value: "72%", label: "Win rate" },
          { icon: UsersRound, value: "14", label: "Squad nights" },
        ].map(({ icon: Icon, value, label }) => (
          <Card key={label} className="rounded-[18px] border-border bg-card p-4 ring-0 sm:p-5">
            <span className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary"><Icon size={18} /></span>
            <p className="mt-4 font-heading text-2xl font-bold tabular-nums sm:text-3xl">{value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{label}</p>
          </Card>
        ))}
      </section>

      <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.85fr)]">
        <div className="space-y-8">
          <section>
            <SectionHeading title="Saved arenas" detail="Your go-to spots for a great session" href="/explore" />
            {savedArenas.length ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {savedArenas.map((arena) => (
                  <Card key={arena.id} className="group flex flex-row items-center gap-3 rounded-[18px] border-border bg-card p-3 ring-0">
                    <ArenaImage src={arena.image} alt={arena.name} className="h-[82px] w-[92px] shrink-0 rounded-xl" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-heading text-sm font-semibold">{arena.name}</p>
                      <p className="mt-1 truncate text-[11px] text-muted-foreground">{arena.neighborhood}</p>
                      <p className="mt-1.5 text-xs font-semibold text-primary">{formatINR(arena.price)}<span className="font-normal text-muted-foreground"> / hr</span></p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <button type="button" onClick={() => { toggleFavorite(arena.id); triggerCustomerFeedback("favorite-remove"); }} aria-label={"Remove " + arena.name + " from saved arenas"} className="grid size-9 place-items-center rounded-xl text-primary hover:bg-primary/10"><Heart size={16} fill="currentColor" /></button>
                      <button type="button" onClick={() => { selectArena(arena.id); triggerCustomerFeedback("navigation"); router.push("/bookings"); }} className="grid size-9 place-items-center rounded-xl text-muted-foreground transition hover:bg-muted hover:text-primary" aria-label={"Book " + arena.name}><ChevronRight size={17} /></button>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <EmptyState title="No saved arenas yet" description="Tap the heart on a place you like and it’ll be waiting here." action={<Button type="button" onClick={() => router.push("/explore")} className="mt-4 h-10 rounded-xl">Explore arenas</Button>} />
            )}
          </section>

          <section>
            <SectionHeading title="Your recent sessions" detail="The last places you played" href="/bookings" />
            {recentBookings.length ? (
              <div className="space-y-3">
                {recentBookings.map((booking) => (
                  <Card key={booking.id} className="flex flex-row items-center gap-3 rounded-[18px] border-border bg-card p-3 ring-0 sm:gap-4 sm:p-4">
                    <ArenaImage src={arenas.find((arena) => arena.id === booking.arenaId)?.image ?? arenas[0].image} alt={booking.arenaName} className="size-[72px] shrink-0 rounded-xl sm:size-[88px]" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2"><p className="truncate font-heading text-sm font-semibold">{booking.arenaName}</p><span className={"rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide " + (booking.status === "upcoming" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground")}>{booking.status}</span></div>
                      <p className="mt-1 text-[11px] text-muted-foreground">{booking.date} · {booking.time} · {booking.duration} hrs</p>
                      <p className="mt-1 text-[10px] text-muted-foreground">{booking.station}</p>
                    </div>
                    <p className="shrink-0 font-heading text-sm font-bold text-primary">{formatINR(booking.total)}</p>
                  </Card>
                ))}
              </div>
            ) : <EmptyState title="Ready for your first session?" description="Book your first station and build your arena history." action={<Button onClick={() => router.push("/explore")} className="mt-4 h-10 rounded-xl">Find an arena</Button>} />}
          </section>
        </div>

        <div className="space-y-8">
          <section>
            <SectionHeading title="Favourite games" detail="The games you keep coming back to" />
            <div className="grid grid-cols-3 gap-2.5">
              {favoriteGames.map((game) => (
                <button key={game.name} type="button" onClick={() => { triggerCustomerFeedback("navigation"); router.push("/explore"); }} className="group min-w-0 overflow-hidden rounded-[16px] border border-border bg-card text-left transition hover:border-primary/35">
                  <ArenaImage src={game.image} alt={game.name + " artwork"} overlay className="aspect-[0.85]" />
                  <span className="block p-2.5 sm:p-3"><span className="block truncate font-heading text-xs font-semibold sm:text-sm">{game.name}</span><span className="mt-1 block truncate text-[9px] text-muted-foreground sm:text-[10px]">{game.genre}</span></span>
                </button>
              ))}
            </div>
          </section>

          <section>
            <SectionHeading title="Achievements" detail="Every session gets you closer" onClick={() => { triggerCustomerFeedback("notification"); notify("You’ve unlocked 8 achievements so far."); }} />
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { icon: Zap, title: "First blood", detail: "First arena booking", active: true },
                { icon: UsersRound, title: "Squad leader", detail: "10 group sessions", active: true },
                { icon: Clock3, title: "Night owl", detail: "Play after midnight", active: true },
                { icon: Award, title: "Legend status", detail: "50 sessions played", active: false },
              ].map(({ icon: Icon, title, detail, active }) => (
                <div key={title} className={"flex min-h-[92px] items-center gap-2.5 rounded-2xl border p-3 " + (active ? "border-primary/20 bg-primary/[0.045]" : "border-border bg-card opacity-60")}>
                  <span className={"grid size-9 shrink-0 place-items-center rounded-xl " + (active ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground")}><Icon size={17} /></span>
                  <div className="min-w-0"><p className="truncate text-xs font-semibold">{title}</p><p className="mt-1 text-[9px] leading-4 text-muted-foreground">{detail}</p></div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <SectionHeading title="Account settings" detail="Fine-tune your mygamingslot experience" />
            <Card className="divide-y divide-border rounded-[20px] border-border bg-card px-4 ring-0 sm:px-5">
              <SettingRow icon={<Bell size={16} />} title="Booking reminders" description="Get a heads-up before your session" checked={reminders} onCheckedChange={(enabled) => { triggerCustomerFeedback("settings-toggle"); setReminders(enabled); }} />
              <SettingRow icon={<Gamepad2 size={16} />} title="Game & arena updates" description="New spots and events near you" checked={news} onCheckedChange={(enabled) => { triggerCustomerFeedback("settings-toggle"); setNews(enabled); }} />
              <SettingRow icon={<Sun size={16} />} title="Light appearance" description="Use the warm porcelain theme in this browser" checked={theme === "light"} onCheckedChange={(enabled) => { triggerCustomerFeedback("settings-toggle"); setTheme(enabled ? "light" : "dark"); }} />
              <button type="button" onClick={() => { triggerCustomerFeedback("notification"); notify("Your privacy settings are up to date."); }} className="flex min-h-[62px] w-full items-center gap-3 text-left">
                <span className="grid size-8 place-items-center rounded-lg bg-primary/10 text-primary"><ShieldCheck size={16} /></span>
                <span className="flex-1"><span className="block text-xs font-semibold">Privacy & security</span><span className="mt-0.5 block text-[10px] text-muted-foreground">Your account, your control</span></span>
                <ChevronRight size={16} className="text-muted-foreground" />
              </button>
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
    <div className="flex min-h-[68px] items-center gap-3">
      <span className="grid size-8 place-items-center rounded-lg bg-primary/10 text-primary">{icon}</span>
      <span className="flex-1"><span className="block text-xs font-semibold">{title}</span><span className="mt-0.5 block text-[10px] text-muted-foreground">{description}</span></span>
      <Switch aria-label={title} checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

import { arenas } from "@/lib/nexus-data";
import type { ArenaAvailabilitySettings, AvailabilityBlock, BookableStation } from "@/lib/booking-availability";
import type { GamingPlatform } from "@/lib/nexus-data";

const demoHoldExpiry = Date.UTC(2030, 0, 1);

function createStations(
  arenaId: string,
  prefix: string,
  type: string,
  platform: GamingPlatform,
  stationCount: number,
  supportedGameIds: string[],
  ratePerHourPaise: number,
): BookableStation[] {
  return Array.from({ length: stationCount }, (_, index) => {
    const number = index + 1;
    const blocks: AvailabilityBlock[] = [];
    if (number === 2) blocks.push({ startMinute: 16 * 60, endMinute: 18 * 60, kind: "booking" });
    if (number === 3) blocks.push({ startMinute: 19 * 60 + 30, endMinute: 20 * 60 + 30, kind: "hold", expiresAt: demoHoldExpiry });
    if (number === 4) blocks.push({ startMinute: 14 * 60, endMinute: 16 * 60, kind: "maintenance" });
    if (number === 5) blocks.push({ startMinute: 21 * 60, endMinute: 22 * 60 + 30, kind: "session" });

    return {
      id: `${arenaId}-${platform.toLowerCase()}-${String(number).padStart(2, "0")}`,
      number,
      name: `${prefix}${String(number).padStart(2, "0")}`,
      type,
      platform,
      supportedGameIds,
      operational: !(number === stationCount && stationCount >= 6),
      ratePerHourPaise,
      blocks,
    };
  });
}

export type BookingArenaConfig = {
  settings: ArenaAvailabilitySettings;
  stations: BookableStation[];
};

const defaultSettings: ArenaAvailabilitySettings = {
  openMinute: 12 * 60,
  closeMinute: 24 * 60,
  bufferMinutes: 5,
  incrementMinutes: 5,
  minimumDurationMinutes: 30,
  maximumDurationMinutes: 360,
  durationStepMinutes: 5,
};

export const bookingArenaConfig: Record<string, BookingArenaConfig> = Object.fromEntries(
  arenas.map((arena) => {
    const stationCount = arena.category === "PC Gaming" ? 6 : arena.category === "Esports" ? 6 : arena.category === "VR" ? 2 : 8;
    const prefix = arena.category === "PS5" ? "PS5 Pod " : arena.category === "VR" ? "VR Bay " : "PC-";
    const type = arena.category === "PS5" ? "PlayStation 5" : arena.category === "VR" ? "VR Bay" : arena.category;
    const platform: GamingPlatform = arena.category === "PS5" ? "PS5" : arena.category === "VR" ? "VR" : "PC";
    return [arena.id, {
      settings: { ...defaultSettings, maximumDurationMinutes: arena.category === "VR" ? 180 : 360 },
      stations: createStations(arena.id, prefix, type, platform, stationCount, arena.supportedGameIds, arena.price * 100),
    } satisfies BookingArenaConfig];
  }),
);

export function getBookingArenaConfig(arenaId: string) {
  return bookingArenaConfig[arenaId];
}

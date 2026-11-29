export type GamingPlatform = "PC" | "PS5" | "VR";
export type AvailabilityBlockKind = "booking" | "session" | "hold" | "maintenance";
export type StationAvailabilityState = "available" | "booked" | "held" | "maintenance" | "closed" | "elapsed" | "incompatible";

export type BookingInterval = {
  startMinute: number;
  endMinute: number;
};

export type AvailabilityBlock = BookingInterval & {
  kind: AvailabilityBlockKind;
  dateKey?: string;
  weekdays?: number[];
  expiresAt?: number;
};

export type BookableStation = {
  id: string;
  number: number;
  name: string;
  type: string;
  platform: GamingPlatform;
  supportedGameIds: string[];
  operational: boolean;
  ratePerHourPaise: number;
  blocks: AvailabilityBlock[];
};

export type ArenaAvailabilitySettings = {
  openMinute: number;
  closeMinute: number;
  bufferMinutes: number;
  incrementMinutes: number;
  minimumDurationMinutes: number;
  maximumDurationMinutes: number;
  durationStepMinutes: number;
};

export type StartAvailabilityQuery = {
  dateKey: string;
  gameId: string;
  platform: GamingPlatform;
  durationMinutes: number;
  stationCount: number;
  settings: ArenaAvailabilitySettings;
  now?: Date;
};

export function intervalsOverlap(existing: BookingInterval, requested: BookingInterval) {
  return existing.startMinute < requested.endMinute && existing.endMinute > requested.startMinute;
}

function parseDateKey(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function getLocalDateKey(date: Date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

export function getLocalMinute(date: Date) {
  return date.getHours() * 60 + date.getMinutes();
}

function blockAppliesOnDate(block: AvailabilityBlock, dateKey: string) {
  if (block.dateKey && block.dateKey !== dateKey) return false;
  return !block.weekdays || block.weekdays.includes(parseDateKey(dateKey).getDay());
}

function activeBlocks(station: BookableStation, dateKey: string, nowMs: number) {
  return station.blocks.filter((block) =>
    blockAppliesOnDate(block, dateKey) && (block.kind !== "hold" || block.expiresAt === undefined || block.expiresAt > nowMs),
  );
}

export function getStationAvailabilityState(
  station: BookableStation,
  query: StartAvailabilityQuery,
  startMinute: number,
) : StationAvailabilityState {
  if (station.platform !== query.platform || !station.supportedGameIds.includes(query.gameId)) return "incompatible";
  if (!station.operational) return "maintenance";

  const requested = { startMinute, endMinute: startMinute + query.durationMinutes };
  if (requested.startMinute < query.settings.openMinute || requested.endMinute > query.settings.closeMinute) return "closed";

  const now = query.now ?? new Date();
  if (query.dateKey === getLocalDateKey(now) && startMinute < getLocalMinute(now)) return "elapsed";

  const protectedInterval = {
    startMinute: requested.startMinute - query.settings.bufferMinutes,
    endMinute: requested.endMinute + query.settings.bufferMinutes,
  };
  const conflictingBlock = activeBlocks(station, query.dateKey, now.getTime()).find((block) => intervalsOverlap(block, protectedInterval));
  if (!conflictingBlock) return "available";
  if (conflictingBlock.kind === "hold") return "held";
  if (conflictingBlock.kind === "maintenance") return "maintenance";
  return "booked";
}

export function getCompatibleStations(
  stations: BookableStation[],
  gameId: string,
  platform: GamingPlatform,
) {
  return stations.filter((station) => station.platform === platform && station.supportedGameIds.includes(gameId));
}

export function getAvailableStationsForInterval(
  stations: BookableStation[],
  query: StartAvailabilityQuery,
  startMinute: number,
) {
  return stations.filter((station) => getStationAvailabilityState(station, query, startMinute) === "available");
}

export function findAvailableStartTimes(stations: BookableStation[], query: StartAvailabilityQuery) {
  const compatibleStations = getCompatibleStations(stations, query.gameId, query.platform);
  const earliest = query.dateKey === getLocalDateKey(query.now ?? new Date())
    ? Math.max(query.settings.openMinute, getLocalMinute(query.now ?? new Date()))
    : query.settings.openMinute;
  const firstStart = Math.ceil(earliest / query.settings.incrementMinutes) * query.settings.incrementMinutes;
  const latestStart = query.settings.closeMinute - query.durationMinutes;
  const startTimes: number[] = [];

  for (let startMinute = firstStart; startMinute <= latestStart; startMinute += query.settings.incrementMinutes) {
    const availableCount = getAvailableStationsForInterval(compatibleStations, query, startMinute).length;
    if (availableCount >= query.stationCount) startTimes.push(startMinute);
  }

  return startTimes;
}

export function getTimelineStartState(
  stations: BookableStation[],
  query: StartAvailabilityQuery,
  startMinute: number,
) : StationAvailabilityState {
  const compatibleStations = getCompatibleStations(stations, query.gameId, query.platform);
  const states = compatibleStations.map((station) => getStationAvailabilityState(station, query, startMinute));
  if (states.filter((state) => state === "available").length >= query.stationCount) return "available";
  if (states.includes("elapsed")) return "elapsed";
  if (states.includes("closed") || startMinute + query.durationMinutes > query.settings.closeMinute) return "closed";
  if (states.includes("held")) return "held";
  if (states.length > 0 && states.every((state) => state === "maintenance" || state === "incompatible")) return "maintenance";
  return "booked";
}

export function nearestAvailableStart(startMinute: number, startTimes: number[]) {
  return startTimes.reduce<number | undefined>((nearest, current) => {
    if (nearest === undefined || Math.abs(current - startMinute) < Math.abs(nearest - startMinute)) return current;
    return nearest;
  }, undefined);
}

export function formatDuration(durationMinutes: number) {
  if (durationMinutes < 60) return `${durationMinutes} min`;
  const hours = Math.floor(durationMinutes / 60);
  const minutes = durationMinutes % 60;
  return minutes ? `${hours} hr ${minutes} min` : `${hours} ${hours === 1 ? "hour" : "hours"}`;
}

export function formatTime(minutes: number) {
  const safeMinutes = ((minutes % 1440) + 1440) % 1440;
  const hour24 = Math.floor(safeMinutes / 60);
  const hour12 = hour24 % 12 || 12;
  const minute = String(safeMinutes % 60).padStart(2, "0");
  return `${hour12}:${minute} ${hour24 >= 12 ? "PM" : "AM"}`;
}

export function formatInputTime(minutes: number) {
  const safeMinutes = ((minutes % 1440) + 1440) % 1440;
  return `${String(Math.floor(safeMinutes / 60)).padStart(2, "0")}:${String(safeMinutes % 60).padStart(2, "0")}`;
}

export function parseInputTime(value: string) {
  const match = value.match(/^(\d{2}):(\d{2})$/);
  if (!match) return undefined;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return undefined;
  return hour * 60 + minute;
}

export function roundToIncrement(value: number, increment: number) {
  return Math.round(value / increment) * increment;
}

export function calculateBookingPricePaise(pricePerHourPaise: number, durationMinutes: number, stationCount: number, discountBasisPoints = 1000) {
  const subtotalPaise = Math.round(pricePerHourPaise * durationMinutes / 60) * stationCount;
  const discountPaise = Math.round(subtotalPaise * discountBasisPoints / 10_000);
  return { subtotalPaise, discountPaise, totalPaise: subtotalPaise - discountPaise };
}

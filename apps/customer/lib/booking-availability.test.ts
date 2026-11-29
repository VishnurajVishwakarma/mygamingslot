import { describe, expect, it } from "vitest";
import {
  calculateBookingPricePaise,
  findAvailableStartTimes,
  getAvailableStationsForInterval,
  getStationAvailabilityState,
  intervalsOverlap,
  type ArenaAvailabilitySettings,
  type BookableStation,
  type StartAvailabilityQuery,
} from "./booking-availability";
import { isBookingCancellationEligible } from "./booking-policies";

const settings: ArenaAvailabilitySettings = {
  openMinute: 12 * 60,
  closeMinute: 14 * 60 + 30,
  bufferMinutes: 0,
  incrementMinutes: 30,
  minimumDurationMinutes: 30,
  maximumDurationMinutes: 150,
  durationStepMinutes: 30,
};

const query: StartAvailabilityQuery = {
  dateKey: "2035-03-12",
  gameId: "valorant",
  platform: "PC",
  durationMinutes: 120,
  stationCount: 1,
  settings,
  now: new Date("2035-03-10T10:00:00"),
};

function station(id: string, blocks: BookableStation["blocks"] = []): BookableStation {
  return {
    id,
    number: 1,
    name: id,
    type: "PC",
    platform: "PC",
    supportedGameIds: ["valorant"],
    operational: true,
    ratePerHourPaise: 15000,
    blocks,
  };
}

describe("booking interval availability", () => {
  it("treats intervals as start-inclusive and end-exclusive", () => {
    expect(intervalsOverlap({ startMinute: 12 * 60, endMinute: 13 * 60 }, { startMinute: 13 * 60, endMinute: 14 * 60 })).toBe(false);
    expect(intervalsOverlap({ startMinute: 12 * 60, endMinute: 13 * 60 + 1 }, { startMinute: 13 * 60, endMinute: 14 * 60 })).toBe(true);
  });

  it("requires a single station to remain free for the complete interval", () => {
    const stations = [
      station("pc-01", [{ startMinute: 12 * 60 + 30, endMinute: 13 * 60 + 30, kind: "booking" }]),
      station("pc-02", [{ startMinute: 13 * 60 + 30, endMinute: 14 * 60 + 30, kind: "session" }]),
    ];

    expect(findAvailableStartTimes(stations, query)).toEqual([]);
    expect(getAvailableStationsForInterval(stations, query, 12 * 60)).toEqual([]);
  });

  it("reserves the requested number of stations simultaneously", () => {
    const stations = [station("pc-01"), station("pc-02")];
    const squadQuery = { ...query, stationCount: 2 };

    expect(findAvailableStartTimes(stations, squadQuery)).toEqual([12 * 60, 12 * 60 + 30]);
    expect(findAvailableStartTimes(stations.slice(0, 1), squadQuery)).toEqual([]);
  });

  it("ignores an expired hold but blocks an active hold", () => {
    const held = station("pc-held", [{ startMinute: 12 * 60, endMinute: 14 * 60, kind: "hold", expiresAt: Date.parse("2035-03-10T09:00:00") }]);

    expect(getStationAvailabilityState(held, query, 12 * 60)).toBe("available");
    expect(getStationAvailabilityState({ ...held, blocks: [{ ...held.blocks[0], expiresAt: Date.parse("2035-03-10T11:00:00") }] }, query, 12 * 60)).toBe("held");
  });

  it("applies confirmed mock bookings only to their selected date", () => {
    const booked = station("pc-date", [{
      startMinute: 12 * 60,
      endMinute: 14 * 60,
      dateKey: "2035-03-12",
      kind: "booking",
    }]);
    const anotherDate = { ...query, dateKey: "2035-03-13" };

    expect(getStationAvailabilityState(booked, query, 12 * 60)).toBe("booked");
    expect(getStationAvailabilityState(booked, anotherDate, 12 * 60)).toBe("available");
  });

  it("applies turnaround buffers at interval edges", () => {
    const bufferedQuery = { ...query, settings: { ...settings, bufferMinutes: 5 } };
    const safelyAdjacent = station("pc-safe", [{ startMinute: 11 * 60, endMinute: 11 * 60 + 54, kind: "booking" }]);
    const insideBuffer = station("pc-conflict", [{ startMinute: 11 * 60, endMinute: 11 * 60 + 56, kind: "booking" }]);

    expect(getStationAvailabilityState(safelyAdjacent, bufferedQuery, 12 * 60)).toBe("available");
    expect(getStationAvailabilityState(insideBuffer, bufferedQuery, 12 * 60)).toBe("booked");
  });

  it("calculates fractional durations and discounts using integer paise", () => {
    expect(calculateBookingPricePaise(15000, 45, 2)).toEqual({
      subtotalPaise: 22500,
      discountPaise: 2250,
      totalPaise: 20250,
    });
  });

  it("allows cancellation until the two-hour cutoff and denies past sessions", () => {
    const now = new Date(2035, 2, 12, 14, 0);
    expect(isBookingCancellationEligible({ status: "upcoming", dateKey: "2035-03-12", startMinute: 16 * 60 }, now)).toBe(true);
    expect(isBookingCancellationEligible({ status: "upcoming", dateKey: "2035-03-12", startMinute: 15 * 60 + 59 }, now)).toBe(false);
    expect(isBookingCancellationEligible({ status: "completed", dateKey: "2035-03-12", startMinute: 17 * 60 }, now)).toBe(false);
  });
});

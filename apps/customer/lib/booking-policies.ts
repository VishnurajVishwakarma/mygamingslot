export const cancellationCutoffMinutes = 120;

export function isBookingCancellationEligible(
  booking: { status: string; dateKey?: string; startMinute?: number },
  now: Date = new Date(),
) {
  if (booking.status !== "upcoming" || !booking.dateKey || booking.startMinute === undefined) return false;
  const [year, month, day] = booking.dateKey.split("-").map(Number);
  if (!year || !month || !day || !Number.isFinite(booking.startMinute)) return false;
  const startAt = new Date(year, month - 1, day, Math.floor(booking.startMinute / 60), booking.startMinute % 60);
  return startAt.getTime() - now.getTime() >= cancellationCutoffMinutes * 60_000;
}

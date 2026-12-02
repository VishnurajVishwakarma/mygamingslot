export type BookingConfirmationState = "idle" | "processing" | "payment-pending" | "booking-pending" | "confirmed" | "failed" | "expired";

export type BookingPassDetails = {
  reference: string;
  arenaName: string;
  neighborhood: string;
  gameName?: string;
  gameArtwork?: string;
  gamePlatform?: string;
  station: string;
  stationNames?: string[];
  stationCount?: number;
  zone?: string;
  platform: string;
  date: string;
  startTime: string;
  endTime?: string;
  duration: number;
  durationLabel?: string;
  total: number;
  bookingStatus?: "confirmed" | "cancelled" | "completed";
  cancellationEligible?: boolean;
  paymentStatus: "paid" | "due" | "refund-pending" | "void";
  paymentMethod: "upi" | "card" | "wallet" | "pay-at-outlet";
  checkInQr?: string;
};

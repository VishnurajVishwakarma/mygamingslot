export type BookingConfirmationState = "idle" | "processing" | "payment-pending" | "booking-pending" | "confirmed" | "failed" | "expired";

export type BookingPassDetails = {
  reference: string;
  arenaName: string;
  neighborhood: string;
  station: string;
  platform: string;
  date: string;
  startTime: string;
  duration: number;
  total: number;
  paymentStatus: "paid" | "due";
  paymentMethod: "wallet" | "pay-at-outlet";
  checkInQr?: string;
};

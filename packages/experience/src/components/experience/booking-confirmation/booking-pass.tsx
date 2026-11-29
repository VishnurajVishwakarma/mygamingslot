"use client";

import { GamingBookingTicket } from "./gaming-booking-ticket";
import type { BookingPassDetails } from "./types";

/** @deprecated Use GamingBookingTicket for new booking ticket surfaces. */
export function BookingPass({ details }: { details: BookingPassDetails }) {
  return <GamingBookingTicket details={details} />;
}

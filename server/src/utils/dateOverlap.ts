const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function normalizeUtcDate(dateInput: string | Date): Date {
  const raw = typeof dateInput === 'string' ? dateInput.slice(0, 10) : dateInput.toISOString().slice(0, 10);
  const parsed = new Date(`${raw}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error('Invalid date provided');
  }
  return parsed;
}

export function calculateNights(checkIn: Date, checkOut: Date): number {
  return Math.round((checkOut.getTime() - checkIn.getTime()) / MS_PER_DAY);
}

/**
 * Half-open interval overlap check: [startA, endA) overlaps [startB, endB)
 * iff startA < endB && endA > startB. Checkout day of one stay can be check-in of the next.
 */
export function rangesOverlap(startA: Date, endA: Date, startB: Date, endB: Date): boolean {
  return startA < endB && endA > startB;
}

export function computeBookingQuote(pricePerNight: number, cleaningFee: number, nights: number) {
  const subtotal = pricePerNight * nights;
  const serviceFee = Math.round(subtotal * 0.12);
  const totalAmount = subtotal + cleaningFee + serviceFee;

  return {
    nights,
    nightlyRate: pricePerNight,
    subtotal,
    cleaningFee,
    serviceFee,
    totalAmount,
  };
}

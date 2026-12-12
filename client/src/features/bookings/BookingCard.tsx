import type { Booking } from './bookings.api';

function formatPrice(priceCents: number): string {
  return `$${(priceCents / 100).toFixed(2)}`;
}

function BookingCard({ booking }: { booking: Booking }) {
  const isCancelled = booking.status === 'CANCELLED';

  return (
    <li>
      <p>Event: {booking.eventId}</p>
      <p>Tickets: {booking.ticketCount}</p>
      <p>{formatPrice(booking.totalPriceCents)}</p>
      <p>{booking.status}</p>

      <button type="button" disabled={isCancelled}>
        Cancel
      </button>
    </li>
  );
}

export default BookingCard;

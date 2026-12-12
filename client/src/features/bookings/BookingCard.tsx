import { useState } from 'react';
import { cancelBooking, type Booking } from './bookings.api';

function formatPrice(priceCents: number): string {
  return `$${(priceCents / 100).toFixed(2)}`;
}

function BookingCard({ booking }: { booking: Booking }) {
  const [status, setStatus] = useState(booking.status);
  const isCancelled = status === 'CANCELLED';

  async function handleCancel() {
    const updated = await cancelBooking(booking.id);
    setStatus(updated.status);
  }

  return (
    <li>
      <p>Event: {booking.eventId}</p>
      <p>Tickets: {booking.ticketCount}</p>
      <p>{formatPrice(booking.totalPriceCents)}</p>
      <p>{status}</p>

      <button type="button" disabled={isCancelled} onClick={handleCancel}>
        Cancel
      </button>
    </li>
  );
}

export default BookingCard;

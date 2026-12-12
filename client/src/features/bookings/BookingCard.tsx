import { useState } from 'react';
import { getErrorMessage } from '../../lib/errors';
import { cancelBooking, type Booking } from './bookings.api';

function formatPrice(priceCents: number): string {
  return `$${(priceCents / 100).toFixed(2)}`;
}

function BookingCard({ booking }: { booking: Booking }) {
  const [status, setStatus] = useState(booking.status);
  const [error, setError] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const isCancelled = status === 'CANCELLED';

  async function handleCancel() {
    setError(null);
    setIsCancelling(true);
    try {
      const updated = await cancelBooking(booking.id);
      setStatus(updated.status);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsCancelling(false);
    }
  }

  return (
    <li>
      <p>Event: {booking.eventId}</p>
      <p>Tickets: {booking.ticketCount}</p>
      <p>{formatPrice(booking.totalPriceCents)}</p>
      <p>{status}</p>

      <button type="button" disabled={isCancelled || isCancelling} onClick={handleCancel}>
        {isCancelling ? 'Cancelling...' : 'Cancel'}
      </button>
      {error && <p role="alert">{error}</p>}
    </li>
  );
}

export default BookingCard;

import { useState } from 'react';
import { getErrorMessage } from '../../lib/errors';
import { bookEvent, type Event } from './events.api';

function formatPrice(priceCents: number): string {
  return `$${(priceCents / 100).toFixed(2)}`;
}

function EventCard({ event }: { event: Event }) {
  const [ticketCount, setTicketCount] = useState(1);
  const [bookedCount, setBookedCount] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isBooking, setIsBooking] = useState(false);

  const isSoldOut = event.seatsAvailable <= 0;
  const hasStarted = new Date(event.dateTime) <= new Date();
  const disabledReason = isSoldOut ? 'Sold out.' : hasStarted ? 'This event has already started.' : null;

  async function handleBook() {
    setError(null);
    setIsBooking(true);
    try {
      const booking = await bookEvent(event.id, ticketCount);
      setBookedCount(booking.ticketCount);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsBooking(false);
    }
  }

  return (
    <li>
      <h2>{event.name}</h2>
      <p>{event.venue}</p>
      <p>{new Date(event.dateTime).toLocaleString()}</p>
      <p>{formatPrice(event.priceCents)}</p>

      <label htmlFor={`ticket-count-${event.id}`}>Tickets</label>
      <input
        id={`ticket-count-${event.id}`}
        type="number"
        min={1}
        value={ticketCount}
        onChange={(e) => setTicketCount(Number(e.target.value))}
      />

      <button type="button" disabled={Boolean(disabledReason) || isBooking} onClick={handleBook}>
        {isBooking ? 'Booking...' : 'Book'}
      </button>
      {disabledReason && <p>{disabledReason}</p>}
      {bookedCount !== null && <p>Booked {bookedCount} ticket(s).</p>}
      {error && <p role="alert">{error}</p>}
    </li>
  );
}

export default EventCard;

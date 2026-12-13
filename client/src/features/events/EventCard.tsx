import { CalendarClock, CheckCircle2, MapPin, Tag, Ticket } from 'lucide-react';
import { useState } from 'react';
import ErrorMessage from '../../components/ErrorMessage';
import { getErrorMessage } from '../../lib/errors';
import { formatPrice } from '../../lib/formatPrice';
import { bookEvent, type Event } from './events.api';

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
    <li className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-5 shadow-md transition hover:shadow-lg">
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-lg font-bold text-slate-900">{event.name}</h2>
        <span className="flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
          <Tag className="h-3 w-3" aria-hidden="true" />
          {event.category}
        </span>
      </div>

      <div className="flex flex-col gap-1.5 text-sm text-slate-500">
        <p className="flex items-center gap-1.5">
          <MapPin className="h-4 w-4 text-fuchsia-500" aria-hidden="true" />
          {event.venue}
        </p>
        <p className="flex items-center gap-1.5">
          <CalendarClock className="h-4 w-4 text-fuchsia-500" aria-hidden="true" />
          {new Date(event.dateTime).toLocaleString()}
        </p>
      </div>

      <p className="text-xl font-extrabold text-indigo-600">{formatPrice(event.priceCents)}</p>

      <div className="mt-1 flex items-end gap-2">
        <div className="flex flex-col gap-1">
          <label htmlFor={`ticket-count-${event.id}`} className="text-xs font-semibold text-slate-500">
            Tickets
          </label>
          <input
            id={`ticket-count-${event.id}`}
            type="number"
            min={1}
            value={ticketCount}
            onChange={(e) => setTicketCount(Number(e.target.value))}
            className="w-20 rounded-lg border border-slate-200 px-3 py-2 text-sm shadow-sm focus:border-fuchsia-500 focus:ring-2 focus:ring-fuchsia-500/30"
          />
        </div>

        <button
          type="button"
          disabled={Boolean(disabledReason) || isBooking}
          onClick={handleBook}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:shadow-md disabled:cursor-not-allowed disabled:from-slate-300 disabled:to-slate-300 disabled:shadow-none"
        >
          <Ticket className="h-4 w-4" aria-hidden="true" />
          {isBooking ? 'Booking...' : 'Book'}
        </button>
      </div>

      {disabledReason && <p className="text-sm font-medium text-rose-600">{disabledReason}</p>}
      {bookedCount !== null && (
        <p className="flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
          Booked {bookedCount} ticket(s).
        </p>
      )}
      {error && <ErrorMessage>{error}</ErrorMessage>}
    </li>
  );
}

export default EventCard;

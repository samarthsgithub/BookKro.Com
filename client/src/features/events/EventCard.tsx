import { CalendarClock, CheckCircle2, MapPin, Ticket } from 'lucide-react';
import { useState } from 'react';
import ErrorMessage from '../../components/ErrorMessage';
import { getErrorMessage } from '../../lib/errors';
import { formatPrice } from '../../lib/formatPrice';
import EventPoster from './EventPoster';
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
    <li className="group flex flex-col overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-xl">
      <div className="relative">
        <EventPoster category={event.category} eventCode={event.eventCode} dimmed={Boolean(disabledReason)} />
        <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
          {event.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h2 className="line-clamp-2 text-lg font-bold leading-snug text-ink-900">{event.name}</h2>
          <div className="mt-1.5 flex flex-col gap-1 text-sm text-slate-500">
            <p className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 flex-shrink-0 text-brand-500" aria-hidden="true" />
              <span className="truncate">{event.venue}</span>
            </p>
            <p className="flex items-center gap-1.5">
              <CalendarClock className="h-4 w-4 flex-shrink-0 text-brand-500" aria-hidden="true" />
              {new Date(event.dateTime).toLocaleString(undefined, {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
                hour: 'numeric',
                minute: '2-digit',
              })}
            </p>
          </div>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-dashed border-slate-200 pt-3">
          <div>
            <p className="text-xs text-slate-400">Per ticket</p>
            <p className="text-xl font-extrabold text-ink-900">{formatPrice(event.priceCents)}</p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <label htmlFor={`ticket-count-${event.id}`} className="text-xs font-semibold text-slate-500">
              Tickets
            </label>
            <input
              id={`ticket-count-${event.id}`}
              type="number"
              min={1}
              value={ticketCount}
              onChange={(e) => setTicketCount(Number(e.target.value))}
              className="w-20 rounded-lg border border-slate-200 px-3 py-1.5 text-sm shadow-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30"
            />
          </div>
        </div>

        <button
          type="button"
          disabled={Boolean(disabledReason) || isBooking}
          onClick={handleBook}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-brand-500 px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
        >
          <Ticket className="h-4 w-4" aria-hidden="true" />
          {isBooking ? 'Booking...' : 'Book'}
        </button>

        {disabledReason && (
          <p className="rounded-lg bg-slate-100 px-3 py-2 text-center text-sm font-semibold text-slate-600">
            {disabledReason}
          </p>
        )}
        {bookedCount !== null && (
          <p className="flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            <CheckCircle2 className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
            Booked {bookedCount} ticket(s).
          </p>
        )}
        {error && <ErrorMessage>{error}</ErrorMessage>}
      </div>
    </li>
  );
}

export default EventCard;

import { CalendarClock, CheckCircle2, MapPin, Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import ErrorMessage from '../../components/ErrorMessage';
import { getErrorMessage } from '../../lib/errors';
import { formatEventDate } from '../../lib/formatEventDate';
import { formatPrice } from '../../lib/formatPrice';
import EventPoster from './EventPoster';
import { bookEvent, type Event } from './events.api';

/** Per-booking cap, as most ticketing sites have. The server still enforces seats available. */
const MAX_TICKETS_PER_BOOKING = 10;
/** Below this many seats, warn that the event is nearly sold out. */
const LOW_SEATS_THRESHOLD = 10;

function clampTickets(value: number, max: number): number {
  return Number.isFinite(value) ? Math.min(max, Math.max(1, Math.trunc(value))) : 1;
}

function EventCard({ event }: { event: Event }) {
  const [seatsAvailable, setSeatsAvailable] = useState(event.seatsAvailable);
  // Raw text so the field can be cleared and retyped; clamped wherever the count is used.
  const [ticketInput, setTicketInput] = useState('1');
  const [bookedCount, setBookedCount] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isBooking, setIsBooking] = useState(false);

  const maxTickets = Math.max(1, Math.min(MAX_TICKETS_PER_BOOKING, seatsAvailable));
  const ticketCount = clampTickets(Number.parseInt(ticketInput, 10), maxTickets);
  const isSoldOut = seatsAvailable <= 0;
  const hasStarted = new Date(event.dateTime) <= new Date();
  const disabledReason = isSoldOut ? 'Sold out.' : hasStarted ? 'This event has already started.' : null;
  const isLowOnSeats = !disabledReason && seatsAvailable <= LOW_SEATS_THRESHOLD;

  function changeTicketCount(value: number) {
    setBookedCount(null);
    setTicketInput(String(clampTickets(value, maxTickets)));
  }

  async function handleBook() {
    setError(null);
    setBookedCount(null);
    setIsBooking(true);
    try {
      const booking = await bookEvent(event.id, ticketCount);
      setBookedCount(booking.ticketCount);
      setSeatsAvailable((seats) => seats - booking.ticketCount);
      setTicketInput('1');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsBooking(false);
    }
  }

  const stepButtonClasses =
    'flex h-9 w-9 items-center justify-center text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent';

  return (
    <li className="flex flex-col overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-black/5 transition hover:shadow-lg">
      <div className="relative">
        <EventPoster category={event.category} eventCode={event.eventCode} dimmed={Boolean(disabledReason)} shape="wide" />
        <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
          {event.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h2 className="line-clamp-2 text-lg font-bold leading-snug text-ink-900">{event.name}</h2>
          <div className="mt-1.5 flex flex-col gap-1 text-sm text-slate-500">
            <p className="flex items-center gap-1.5">
              <CalendarClock className="h-4 w-4 flex-shrink-0 text-brand-500" aria-hidden="true" />
              {formatEventDate(event.dateTime)}
            </p>
            <p className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 flex-shrink-0 text-brand-500" aria-hidden="true" />
              <span className="truncate">{event.venue}</span>
            </p>
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-dashed border-slate-200 pt-3">
          <div>
            <p className="text-lg font-extrabold text-ink-900">{formatPrice(event.priceCents)}</p>
            <p className="text-xs text-slate-400">per ticket</p>
          </div>
          {isLowOnSeats && (
            <p className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
              Only {seatsAvailable} {seatsAvailable === 1 ? 'seat' : 'seats'} left
            </p>
          )}
        </div>

        {disabledReason ? (
          <>
            <button
              type="button"
              disabled
              className="rounded-lg bg-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-500"
            >
              Book
            </button>
            <p className="text-center text-sm font-medium text-slate-500">{disabledReason}</p>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-lg ring-1 ring-slate-200">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => changeTicketCount(ticketCount - 1)}
                disabled={ticketCount <= 1 || isBooking}
                className={`${stepButtonClasses} rounded-l-lg`}
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <label htmlFor={`ticket-count-${event.id}`} className="sr-only">
                Tickets
              </label>
              <input
                id={`ticket-count-${event.id}`}
                type="number"
                inputMode="numeric"
                min={1}
                max={maxTickets}
                value={ticketInput}
                onChange={(e) => {
                  setBookedCount(null);
                  setTicketInput(e.target.value);
                }}
                onBlur={() => changeTicketCount(ticketCount)}
                className="h-9 w-10 border-0 bg-transparent p-0 text-center text-sm font-semibold text-ink-900 [appearance:textfield] focus:ring-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => changeTicketCount(ticketCount + 1)}
                disabled={ticketCount >= maxTickets || isBooking}
                className={`${stepButtonClasses} rounded-r-lg`}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <button
              type="button"
              disabled={isBooking}
              onClick={handleBook}
              className="flex-1 rounded-lg bg-brand-500 px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600 disabled:cursor-wait disabled:opacity-70"
            >
              {isBooking ? 'Booking...' : 'Book'}
            </button>
          </div>
        )}

        {!disabledReason && (
          <p className="-mt-1 text-right text-xs text-slate-500">Total {formatPrice(event.priceCents * ticketCount)}</p>
        )}

        {bookedCount !== null && (
          <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
            <p>
              Booked {bookedCount} {bookedCount === 1 ? 'ticket' : 'tickets'}.{' '}
              <Link to="/my-bookings" className="font-semibold underline underline-offset-2">
                View my bookings
              </Link>
            </p>
          </div>
        )}
        {error && <ErrorMessage>{error}</ErrorMessage>}
      </div>
    </li>
  );
}

export default EventCard;

import { CalendarClock, MapPin, Ticket } from 'lucide-react';
import { useState } from 'react';
import ErrorMessage from '../../components/ErrorMessage';
import { getErrorMessage } from '../../lib/errors';
import { formatEventDate } from '../../lib/formatEventDate';
import { formatPrice } from '../../lib/formatPrice';
import { getCategoryStyle } from '../events/categoryStyles';
import { cancelBooking, type Booking } from './bookings.api';

function BookingCard({ booking }: { booking: Booking }) {
  const [status, setStatus] = useState(booking.status);
  const [error, setError] = useState<string | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  // Older API versions returned bookings without the event summary; degrade instead of crashing.
  const event = booking.event ?? {
    id: booking.eventId,
    eventCode: '',
    name: 'Event details unavailable',
    venue: '—',
    category: '',
    dateTime: '',
  };
  const hasEventDetails = Boolean(booking.event);
  const isCancelled = status === 'CANCELLED';
  const hasStarted = hasEventDetails && new Date(event.dateTime) <= new Date();
  const { gradient, Icon } = getCategoryStyle(event.category);
  const ticketLabel = `${booking.ticketCount} ${booking.ticketCount === 1 ? 'ticket' : 'tickets'}`;

  async function handleConfirmCancel() {
    setError(null);
    setIsCancelling(true);
    try {
      const updated = await cancelBooking(booking.id);
      setStatus(updated.status);
      setIsConfirming(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsCancelling(false);
    }
  }

  return (
    <li
      className={`flex overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-black/5 ${isCancelled || hasStarted ? 'opacity-80' : ''}`}
    >
      <div
        className={`hidden w-28 flex-none flex-col items-center justify-center gap-2 bg-gradient-to-br ${gradient} text-white sm:flex ${isCancelled ? 'grayscale' : ''}`}
        aria-hidden="true"
      >
        <Icon className="h-8 w-8" />
        <span className="text-[10px] font-semibold uppercase tracking-widest opacity-80">{event.eventCode}</span>
      </div>

      {/* Perforated edge between the stub and the ticket body. */}
      <div className="hidden border-l-2 border-dashed border-slate-200 sm:block" aria-hidden="true" />

      <div className="flex min-w-0 flex-1 flex-col gap-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-bold text-ink-900">{event.name}</h3>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
              <CalendarClock className="h-4 w-4 flex-none text-brand-500" aria-hidden="true" />
              {hasEventDetails ? formatEventDate(event.dateTime) : 'Date unavailable'}
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-500">
              <MapPin className="h-4 w-4 flex-none text-brand-500" aria-hidden="true" />
              <span>{event.venue}</span>
            </p>
          </div>
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
              isCancelled ? 'bg-slate-100 text-slate-500' : 'bg-emerald-50 text-emerald-700'
            }`}
          >
            {isCancelled ? 'Cancelled' : 'Confirmed'}
          </span>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-3 border-t border-dashed border-slate-200 pt-3">
          <div className="flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1.5 font-medium text-slate-700">
              <Ticket className="h-4 w-4 text-slate-400" aria-hidden="true" />
              {ticketLabel}
            </span>
            <span className="text-base font-bold text-ink-900">{formatPrice(booking.totalPriceCents)}</span>
          </div>

          {!isCancelled && !isConfirming && (
            <button
              type="button"
              disabled={hasStarted}
              onClick={() => setIsConfirming(true)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-slate-200 disabled:hover:bg-transparent disabled:hover:text-slate-600"
            >
              Cancel booking
            </button>
          )}
        </div>

        {!isCancelled && hasStarted && (
          <p className="text-xs text-slate-500">This event has already started, so it can no longer be cancelled.</p>
        )}

        {isConfirming && !isCancelled && (
          <div className="flex flex-col gap-3 rounded-lg bg-rose-50 p-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-rose-800">
              Cancel {ticketLabel} for {event.name}? Your seats will be released.
            </p>
            <div className="flex flex-none gap-2">
              <button
                type="button"
                onClick={() => setIsConfirming(false)}
                disabled={isCancelling}
                className="rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 transition hover:bg-slate-50"
              >
                Keep booking
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                disabled={isCancelling}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
              >
                {isCancelling ? 'Cancelling...' : 'Yes, cancel'}
              </button>
            </div>
          </div>
        )}

        {error && <ErrorMessage>{error}</ErrorMessage>}
      </div>
    </li>
  );
}

export default BookingCard;

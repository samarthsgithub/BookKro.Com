import { Ban, Ticket, XCircle } from 'lucide-react';
import { useState } from 'react';
import ErrorMessage from '../../components/ErrorMessage';
import { getErrorMessage } from '../../lib/errors';
import { formatPrice } from '../../lib/formatPrice';
import { cancelBooking, type Booking } from './bookings.api';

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
    <li className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-5 shadow-md sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
          <Ticket className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-0.5">
          <p className="text-sm text-slate-500">Event: {booking.eventId}</p>
          <p className="font-semibold text-slate-900">Tickets: {booking.ticketCount}</p>
          <p className="font-semibold text-indigo-600">{formatPrice(booking.totalPriceCents)}</p>
          <span
            className={`mt-1 inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              isCancelled ? 'bg-slate-100 text-slate-500' : 'bg-emerald-50 text-emerald-700'
            }`}
          >
            {isCancelled && <Ban className="h-3 w-3" aria-hidden="true" />}
            {status}
          </span>
          {error && (
            <div className="mt-2">
              <ErrorMessage>{error}</ErrorMessage>
            </div>
          )}
        </div>
      </div>

      <button
        type="button"
        disabled={isCancelled || isCancelling}
        onClick={handleCancel}
        className="flex items-center justify-center gap-1.5 rounded-lg border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400 disabled:hover:bg-transparent"
      >
        <XCircle className="h-4 w-4" aria-hidden="true" />
        {isCancelling ? 'Cancelling...' : 'Cancel'}
      </button>
    </li>
  );
}

export default BookingCard;

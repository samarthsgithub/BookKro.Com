import { CheckCircle2, PlusCircle, Save } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import ErrorMessage from '../../components/ErrorMessage';
import { isoToLocalDateTime, localDateTimeToIso } from '../../lib/dateTime';
import { getErrorMessage } from '../../lib/errors';
import { createEvent, updateEvent, type Event } from '../events/events.api';

const inputClasses =
  'w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 shadow-sm transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30';
const labelClasses = 'text-xs font-semibold text-slate-500';

function AdminEventForm({
  event,
  onSaved,
}: { event?: Event; onSaved?: (event: Event) => void } = {}) {
  const [eventCode, setEventCode] = useState(event?.eventCode ?? '');
  const [name, setName] = useState(event?.name ?? '');
  const [venue, setVenue] = useState(event?.venue ?? '');
  const [category, setCategory] = useState(event?.category ?? '');
  const [dateTime, setDateTime] = useState(event ? isoToLocalDateTime(event.dateTime) : '');
  const [priceCents, setPriceCents] = useState(event ? String(event.priceCents) : '');
  const [seats, setSeats] = useState('');
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const fields = {
        eventCode,
        name,
        venue,
        category,
        dateTime: dateTime ? localDateTimeToIso(dateTime) : dateTime,
        priceCents: Number(priceCents),
      };
      const saved = event
        ? await updateEvent(event.id, fields)
        : await createEvent({ ...fields, seats: Number(seats) });
      setSuccess(true);
      onSaved?.(saved);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={
        event
          ? 'flex flex-col gap-3'
          : 'rounded-2xl border border-slate-100 bg-white p-5 shadow-md'
      }
    >
      {!event && (
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-slate-900">
          <PlusCircle className="h-5 w-5 text-brand-500" aria-hidden="true" />
          Create event
        </h2>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="admin-event-code" className={labelClasses}>
            Event code
          </label>
          <input
            id="admin-event-code"
            value={eventCode}
            onChange={(e) => setEventCode(e.target.value)}
            className={inputClasses}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="admin-event-name" className={labelClasses}>
            Name
          </label>
          <input
            id="admin-event-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClasses}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="admin-event-venue" className={labelClasses}>
            Venue
          </label>
          <input
            id="admin-event-venue"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            className={inputClasses}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="admin-event-category" className={labelClasses}>
            Category
          </label>
          <input
            id="admin-event-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={inputClasses}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="admin-event-date-time" className={labelClasses}>
            Date and time
          </label>
          <input
            id="admin-event-date-time"
            type="datetime-local"
            value={dateTime}
            onChange={(e) => setDateTime(e.target.value)}
            className={inputClasses}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="admin-event-price" className={labelClasses}>
            Price (cents)
          </label>
          <input
            id="admin-event-price"
            type="number"
            min={0}
            value={priceCents}
            onChange={(e) => setPriceCents(e.target.value)}
            className={inputClasses}
          />
        </div>

        {!event && (
          <div className="flex flex-col gap-1">
            <label htmlFor="admin-event-seats" className={labelClasses}>
              Seats
            </label>
            <input
              id="admin-event-seats"
              type="number"
              min={1}
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
              className={inputClasses}
            />
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-3 flex w-fit items-center justify-center gap-1.5 rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {event ? <Save className="h-4 w-4" aria-hidden="true" /> : <PlusCircle className="h-4 w-4" aria-hidden="true" />}
        {isSubmitting ? 'Saving...' : event ? 'Save changes' : 'Create event'}
      </button>

      {success && (
        <p className="mt-2 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
          {event ? 'Event updated.' : 'Event created.'}
        </p>
      )}
      {error && (
        <div className="mt-2">
          <ErrorMessage>{error}</ErrorMessage>
        </div>
      )}
    </form>
  );
}

export default AdminEventForm;

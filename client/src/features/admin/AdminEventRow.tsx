import { CalendarClock, MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import ErrorMessage from '../../components/ErrorMessage';
import { getErrorMessage } from '../../lib/errors';
import { formatEventDate } from '../../lib/formatEventDate';
import { formatPrice } from '../../lib/formatPrice';
import { getCategoryStyle } from '../events/categoryStyles';
import { addSeats, deleteEvent, type Event } from '../events/events.api';
import AdminEventForm from './AdminEventForm';

function AdminEventRow({ event, onDeleted }: { event: Event; onDeleted: (id: string) => void }) {
  const [currentEvent, setCurrentEvent] = useState(event);
  const [seatsToAdd, setSeatsToAdd] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isAddingSeats, setIsAddingSeats] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const { gradient, Icon } = getCategoryStyle(currentEvent.category);

  async function handleDelete() {
    setError(null);
    setIsDeleting(true);
    try {
      await deleteEvent(currentEvent.id);
      onDeleted(currentEvent.id);
    } catch (err) {
      setError(getErrorMessage(err));
      setIsDeleting(false);
    }
  }

  async function handleAddSeats(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    const seats = Number(seatsToAdd);
    if (!Number.isInteger(seats) || seats < 1) {
      setError('Enter a whole number of seats to add (at least 1).');
      return;
    }
    setError(null);
    setIsAddingSeats(true);
    try {
      const updated = await addSeats(currentEvent.id, seats);
      setCurrentEvent(updated);
      setSeatsToAdd('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsAddingSeats(false);
    }
  }

  if (isEditing) {
    return (
      <li className="rounded-xl bg-white p-5 shadow-sm ring-2 ring-brand-200">
        <p className="mb-4 text-sm font-semibold text-slate-500">Editing {currentEvent.name}</p>
        <AdminEventForm
          event={currentEvent}
          onCancel={() => setIsEditing(false)}
          onSaved={(saved) => {
            setCurrentEvent(saved);
            setIsEditing(false);
          }}
        />
      </li>
    );
  }

  return (
    <li className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-1 items-start gap-4">
          <span
            className={`flex h-12 w-12 flex-none items-center justify-center rounded-lg bg-gradient-to-br ${gradient} text-white`}
            aria-hidden="true"
          >
            <Icon className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-bold text-ink-900">{currentEvent.name}</p>
            <p className="mt-0.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              {currentEvent.eventCode} · {currentEvent.category}
            </p>
            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
              <span className="flex items-center gap-1">
                <CalendarClock className="h-4 w-4 text-slate-400" aria-hidden="true" />
                {formatEventDate(currentEvent.dateTime)}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4 text-slate-400" aria-hidden="true" />
                {currentEvent.venue}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6 text-sm">
          <div>
            <p className="font-bold text-ink-900">{formatPrice(currentEvent.priceCents)}</p>
            <p className="text-xs text-slate-400">per ticket</p>
          </div>
          <p
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
              currentEvent.seatsAvailable === 0 ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-600'
            }`}
          >
            {currentEvent.seatsAvailable} {currentEvent.seatsAvailable === 1 ? 'seat' : 'seats'} left
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <form onSubmit={handleAddSeats} className="flex items-center rounded-lg ring-1 ring-slate-200">
            <label htmlFor={`add-seats-${currentEvent.id}`} className="sr-only">
              Add seats
            </label>
            <input
              id={`add-seats-${currentEvent.id}`}
              type="number"
              inputMode="numeric"
              min={1}
              placeholder="+ seats"
              value={seatsToAdd}
              onChange={(e) => setSeatsToAdd(e.target.value)}
              className="h-8 w-20 rounded-l-lg border-0 bg-transparent px-2.5 text-sm focus:ring-2 focus:ring-brand-500/30"
            />
            <button
              type="submit"
              disabled={isAddingSeats}
              className="flex h-8 items-center gap-1 rounded-r-lg border-l border-slate-200 px-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {isAddingSeats ? 'Adding...' : 'Add seats'}
            </button>
          </form>

          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="flex h-8 items-center gap-1 rounded-lg px-2.5 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 transition hover:bg-slate-50"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            Edit
          </button>

          {!isConfirmingDelete && (
            <button
              type="button"
              onClick={() => setIsConfirmingDelete(true)}
              className="flex h-8 items-center gap-1 rounded-lg px-2.5 text-sm font-semibold text-rose-600 ring-1 ring-rose-200 transition hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Delete
            </button>
          )}
        </div>
      </div>

      {isConfirmingDelete && (
        <div className="mt-4 flex flex-col gap-3 rounded-lg bg-rose-50 p-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-rose-800">
            Delete "{currentEvent.name}"? This can't be undone, and it will disappear from the site.
          </p>
          <div className="flex flex-none gap-2">
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => setIsConfirmingDelete(false)}
              className="rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 transition hover:bg-slate-50"
            >
              Keep event
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={handleDelete}
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
            >
              {isDeleting ? 'Deleting...' : 'Yes, delete'}
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-3">
          <ErrorMessage>{error}</ErrorMessage>
        </div>
      )}
    </li>
  );
}

export default AdminEventRow;

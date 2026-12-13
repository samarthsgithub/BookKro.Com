import { PlusCircle, Trash2, Users } from 'lucide-react';
import { useState } from 'react';
import ErrorMessage from '../../components/ErrorMessage';
import { getErrorMessage } from '../../lib/errors';
import { addSeats, deleteEvent, type Event } from '../events/events.api';
import AdminEventForm from './AdminEventForm';

function AdminEventRow({ event, onDeleted }: { event: Event; onDeleted: (id: string) => void }) {
  const [currentEvent, setCurrentEvent] = useState(event);
  const [seatsToAdd, setSeatsToAdd] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isAddingSeats, setIsAddingSeats] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  async function handleDelete() {
    setError(null);
    setIsDeleting(true);
    try {
      await deleteEvent(currentEvent.id);
      onDeleted(currentEvent.id);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleAddSeats() {
    setError(null);
    setIsAddingSeats(true);
    try {
      const updated = await addSeats(currentEvent.id, Number(seatsToAdd));
      setCurrentEvent(updated);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsAddingSeats(false);
    }
  }

  if (isEditing) {
    return (
      <li className="rounded-2xl border border-fuchsia-200 bg-fuchsia-50/40 p-5 shadow-md">
        <AdminEventForm
          event={currentEvent}
          onSaved={(saved) => {
            setCurrentEvent(saved);
            setIsEditing(false);
          }}
        />
      </li>
    );
  }

  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-5 shadow-md sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-bold text-slate-900">{currentEvent.name}</p>
        <p className="flex items-center gap-1.5 text-sm text-slate-500">
          <Users className="h-4 w-4" aria-hidden="true" />
          Seats available: {currentEvent.seatsAvailable}
        </p>
        {error && (
          <div className="mt-2">
            <ErrorMessage>{error}</ErrorMessage>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor={`add-seats-${currentEvent.id}`} className="text-xs font-semibold text-slate-500">
          Add seats
        </label>
        <input
          id={`add-seats-${currentEvent.id}`}
          type="number"
          min={1}
          value={seatsToAdd}
          onChange={(e) => setSeatsToAdd(e.target.value)}
          className="w-20 rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm shadow-sm focus:border-fuchsia-500 focus:ring-2 focus:ring-fuchsia-500/30"
        />
        <button
          type="button"
          disabled={isAddingSeats}
          onClick={handleAddSeats}
          className="flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          {isAddingSeats ? 'Adding...' : 'Add seats'}
        </button>

        <button
          type="button"
          onClick={() => setIsEditing(true)}
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          Edit
        </button>

        <button
          type="button"
          disabled={isDeleting}
          onClick={handleDelete}
          className="flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          {isDeleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </li>
  );
}

export default AdminEventRow;

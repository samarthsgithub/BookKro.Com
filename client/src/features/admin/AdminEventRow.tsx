import { useState } from 'react';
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
      <li>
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
    <li>
      <p>{currentEvent.name}</p>
      <p>Seats available: {currentEvent.seatsAvailable}</p>

      <label htmlFor={`add-seats-${currentEvent.id}`}>Add seats</label>
      <input
        id={`add-seats-${currentEvent.id}`}
        type="number"
        min={1}
        value={seatsToAdd}
        onChange={(e) => setSeatsToAdd(e.target.value)}
      />
      <button type="button" disabled={isAddingSeats} onClick={handleAddSeats}>
        {isAddingSeats ? 'Adding...' : 'Add seats'}
      </button>

      <button type="button" onClick={() => setIsEditing(true)}>
        Edit
      </button>

      <button type="button" disabled={isDeleting} onClick={handleDelete}>
        {isDeleting ? 'Deleting...' : 'Delete'}
      </button>
      {error && <p role="alert">{error}</p>}
    </li>
  );
}

export default AdminEventRow;

import { useState } from 'react';
import { getErrorMessage } from '../../lib/errors';
import { addSeats, deleteEvent, type Event } from '../events/events.api';

function AdminEventRow({ event, onDeleted }: { event: Event; onDeleted: (id: string) => void }) {
  const [seatsAvailable, setSeatsAvailable] = useState(event.seatsAvailable);
  const [seatsToAdd, setSeatsToAdd] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isAddingSeats, setIsAddingSeats] = useState(false);

  async function handleDelete() {
    setError(null);
    setIsDeleting(true);
    try {
      await deleteEvent(event.id);
      onDeleted(event.id);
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
      const updated = await addSeats(event.id, Number(seatsToAdd));
      setSeatsAvailable(updated.seatsAvailable);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsAddingSeats(false);
    }
  }

  return (
    <li>
      <p>{event.name}</p>
      <p>Seats available: {seatsAvailable}</p>

      <label htmlFor={`add-seats-${event.id}`}>Add seats</label>
      <input
        id={`add-seats-${event.id}`}
        type="number"
        min={1}
        value={seatsToAdd}
        onChange={(e) => setSeatsToAdd(e.target.value)}
      />
      <button type="button" disabled={isAddingSeats} onClick={handleAddSeats}>
        {isAddingSeats ? 'Adding...' : 'Add seats'}
      </button>

      <button type="button" disabled={isDeleting} onClick={handleDelete}>
        {isDeleting ? 'Deleting...' : 'Delete'}
      </button>
      {error && <p role="alert">{error}</p>}
    </li>
  );
}

export default AdminEventRow;

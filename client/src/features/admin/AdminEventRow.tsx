import { useState } from 'react';
import { getErrorMessage } from '../../lib/errors';
import { deleteEvent, type Event } from '../events/events.api';

function AdminEventRow({ event, onDeleted }: { event: Event; onDeleted: (id: string) => void }) {
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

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

  return (
    <li>
      <p>{event.name}</p>

      <button type="button" disabled={isDeleting} onClick={handleDelete}>
        {isDeleting ? 'Deleting...' : 'Delete'}
      </button>
      {error && <p role="alert">{error}</p>}
    </li>
  );
}

export default AdminEventRow;

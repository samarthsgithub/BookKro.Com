import { useEffect, useState } from 'react';
import { getErrorMessage } from '../../lib/errors';
import { listEvents, type Event } from '../events/events.api';
import AdminEventForm from './AdminEventForm';
import AdminEventRow from './AdminEventRow';

function AdminEvents() {
  const [events, setEvents] = useState<Event[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listEvents()
      .then((result) => setEvents(result.events))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  function handleDeleted(id: string) {
    setEvents((current) => current?.filter((event) => event.id !== id) ?? current);
  }

  function handleCreated(created: Event) {
    setEvents((current) => [...(current ?? []), created]);
  }

  return (
    <div>
      <AdminEventForm onSaved={handleCreated} />

      {renderContent()}
    </div>
  );

  function renderContent() {
    if (error) {
      return <p role="alert">{error}</p>;
    }

    if (events === null) {
      return <p>Loading events...</p>;
    }

    if (events.length === 0) {
      return <p>No events.</p>;
    }

    return (
      <ul>
        {events.map((event) => (
          <AdminEventRow key={event.id} event={event} onDeleted={handleDeleted} />
        ))}
      </ul>
    );
  }
}

export default AdminEvents;

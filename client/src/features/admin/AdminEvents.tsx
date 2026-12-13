import { useEffect, useState } from 'react';
import { getErrorMessage } from '../../lib/errors';
import { listEvents, type Event } from '../events/events.api';

function AdminEvents() {
  const [events, setEvents] = useState<Event[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listEvents()
      .then((result) => setEvents(result.events))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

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
        <li key={event.id}>{event.name}</li>
      ))}
    </ul>
  );
}

export default AdminEvents;

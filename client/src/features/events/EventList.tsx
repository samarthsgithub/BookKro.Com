import { useEffect, useState } from 'react';
import { listEvents, type Event } from './events.api';

function EventList() {
  const [events, setEvents] = useState<Event[] | null>(null);

  useEffect(() => {
    listEvents().then((result) => setEvents(result.events));
  }, []);

  if (events === null) {
    return <p>Loading events...</p>;
  }

  if (events.length === 0) {
    return <p>No upcoming events.</p>;
  }

  return (
    <ul>
      {events.map((event) => (
        <li key={event.id}>
          <h2>{event.name}</h2>
          <p>{event.venue}</p>
          <p>{new Date(event.dateTime).toLocaleString()}</p>
          <p>{formatPrice(event.priceCents)}</p>
        </li>
      ))}
    </ul>
  );
}

function formatPrice(priceCents: number): string {
  return `$${(priceCents / 100).toFixed(2)}`;
}

export default EventList;

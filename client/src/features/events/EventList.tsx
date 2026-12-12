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

  return null;
}

export default EventList;

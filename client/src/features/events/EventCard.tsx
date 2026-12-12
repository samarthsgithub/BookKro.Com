import { useState } from 'react';
import type { Event } from './events.api';

function formatPrice(priceCents: number): string {
  return `$${(priceCents / 100).toFixed(2)}`;
}

function EventCard({ event }: { event: Event }) {
  const [ticketCount, setTicketCount] = useState(1);

  return (
    <li>
      <h2>{event.name}</h2>
      <p>{event.venue}</p>
      <p>{new Date(event.dateTime).toLocaleString()}</p>
      <p>{formatPrice(event.priceCents)}</p>

      <label htmlFor={`ticket-count-${event.id}`}>Tickets</label>
      <input
        id={`ticket-count-${event.id}`}
        type="number"
        min={1}
        value={ticketCount}
        onChange={(e) => setTicketCount(Number(e.target.value))}
      />

      <button type="button">Book</button>
    </li>
  );
}

export default EventCard;

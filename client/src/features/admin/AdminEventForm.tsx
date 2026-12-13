import { useState, type FormEvent } from 'react';
import { getErrorMessage } from '../../lib/errors';
import { createEvent } from '../events/events.api';

function AdminEventForm() {
  const [eventCode, setEventCode] = useState('');
  const [name, setName] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState('');
  const [dateTime, setDateTime] = useState('');
  const [priceCents, setPriceCents] = useState('');
  const [seats, setSeats] = useState('');
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await createEvent({
        eventCode,
        name,
        venue,
        category,
        dateTime,
        priceCents: Number(priceCents),
        seats: Number(seats),
      });
      setSuccess(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="admin-event-code">Event code</label>
      <input
        id="admin-event-code"
        value={eventCode}
        onChange={(event) => setEventCode(event.target.value)}
      />

      <label htmlFor="admin-event-name">Name</label>
      <input id="admin-event-name" value={name} onChange={(event) => setName(event.target.value)} />

      <label htmlFor="admin-event-venue">Venue</label>
      <input
        id="admin-event-venue"
        value={venue}
        onChange={(event) => setVenue(event.target.value)}
      />

      <label htmlFor="admin-event-category">Category</label>
      <input
        id="admin-event-category"
        value={category}
        onChange={(event) => setCategory(event.target.value)}
      />

      <label htmlFor="admin-event-date-time">Date and time</label>
      <input
        id="admin-event-date-time"
        type="datetime-local"
        value={dateTime}
        onChange={(event) => setDateTime(event.target.value)}
      />

      <label htmlFor="admin-event-price">Price (cents)</label>
      <input
        id="admin-event-price"
        type="number"
        min={0}
        value={priceCents}
        onChange={(event) => setPriceCents(event.target.value)}
      />

      <label htmlFor="admin-event-seats">Seats</label>
      <input
        id="admin-event-seats"
        type="number"
        min={1}
        value={seats}
        onChange={(event) => setSeats(event.target.value)}
      />

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Creating...' : 'Create event'}
      </button>

      {success && <p>Event created.</p>}
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

export default AdminEventForm;

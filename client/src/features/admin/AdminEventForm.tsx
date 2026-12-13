import { useState, type FormEvent } from 'react';
import { getErrorMessage } from '../../lib/errors';
import { createEvent, updateEvent, type Event } from '../events/events.api';

function AdminEventForm({
  event,
  onSaved,
}: { event?: Event; onSaved?: (event: Event) => void } = {}) {
  const [eventCode, setEventCode] = useState(event?.eventCode ?? '');
  const [name, setName] = useState(event?.name ?? '');
  const [venue, setVenue] = useState(event?.venue ?? '');
  const [category, setCategory] = useState(event?.category ?? '');
  const [dateTime, setDateTime] = useState(event?.dateTime ?? '');
  const [priceCents, setPriceCents] = useState(event ? String(event.priceCents) : '');
  const [seats, setSeats] = useState('');
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const fields = { eventCode, name, venue, category, dateTime, priceCents: Number(priceCents) };
      const saved = event
        ? await updateEvent(event.id, fields)
        : await createEvent({ ...fields, seats: Number(seats) });
      setSuccess(true);
      onSaved?.(saved);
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
        onChange={(e) => setEventCode(e.target.value)}
      />

      <label htmlFor="admin-event-name">Name</label>
      <input id="admin-event-name" value={name} onChange={(e) => setName(e.target.value)} />

      <label htmlFor="admin-event-venue">Venue</label>
      <input id="admin-event-venue" value={venue} onChange={(e) => setVenue(e.target.value)} />

      <label htmlFor="admin-event-category">Category</label>
      <input
        id="admin-event-category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      />

      <label htmlFor="admin-event-date-time">Date and time</label>
      <input
        id="admin-event-date-time"
        type="datetime-local"
        value={dateTime}
        onChange={(e) => setDateTime(e.target.value)}
      />

      <label htmlFor="admin-event-price">Price (cents)</label>
      <input
        id="admin-event-price"
        type="number"
        min={0}
        value={priceCents}
        onChange={(e) => setPriceCents(e.target.value)}
      />

      {!event && (
        <>
          <label htmlFor="admin-event-seats">Seats</label>
          <input
            id="admin-event-seats"
            type="number"
            min={1}
            value={seats}
            onChange={(e) => setSeats(e.target.value)}
          />
        </>
      )}

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Saving...' : event ? 'Save changes' : 'Create event'}
      </button>

      {success && <p>{event ? 'Event updated.' : 'Event created.'}</p>}
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

export default AdminEventForm;

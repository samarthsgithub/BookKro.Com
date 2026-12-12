import { useEffect, useState } from 'react';
import { getErrorMessage } from '../../lib/errors';
import { listEvents, searchEvents, type Event } from './events.api';

function EventList() {
  const [events, setEvents] = useState<Event[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    listEvents()
      .then((result) => setEvents(result.events))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  function handleClear() {
    setName('');
    setCategory('');
    setDateFrom('');
    setDateTo('');
    setError(null);
    listEvents()
      .then((result) => setEvents(result.events))
      .catch((err) => setError(getErrorMessage(err)));
  }

  function handleSubmit() {
    setError(null);
    const filters = { name, category, dateFrom, dateTo };
    const hasFilter = Object.values(filters).some((value) => value !== '');
    const request = hasFilter ? searchEvents(filters) : listEvents();
    request.then((result) => setEvents(result.events)).catch((err) => setError(getErrorMessage(err)));
  }

  return (
    <div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit();
        }}
      >
        <label htmlFor="filter-name">Name</label>
        <input id="filter-name" value={name} onChange={(event) => setName(event.target.value)} />

        <label htmlFor="filter-category">Category</label>
        <input id="filter-category" value={category} onChange={(event) => setCategory(event.target.value)} />

        <label htmlFor="filter-date-from">From</label>
        <input
          id="filter-date-from"
          type="date"
          value={dateFrom}
          onChange={(event) => setDateFrom(event.target.value)}
        />

        <label htmlFor="filter-date-to">To</label>
        <input id="filter-date-to" type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} />

        <button type="submit">Search</button>
        <button type="button" onClick={handleClear}>
          Clear
        </button>
      </form>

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
}

function formatPrice(priceCents: number): string {
  return `$${(priceCents / 100).toFixed(2)}`;
}

export default EventList;

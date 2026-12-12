import { useEffect, useState } from 'react';
import { getErrorMessage } from '../../lib/errors';
import { listMyBookings, type Booking } from './bookings.api';

function formatPrice(priceCents: number): string {
  return `$${(priceCents / 100).toFixed(2)}`;
}

function MyBookings() {
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listMyBookings()
      .then((result) => setBookings(result.bookings))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  if (error) {
    return <p role="alert">{error}</p>;
  }

  if (bookings === null) {
    return <p>Loading bookings...</p>;
  }

  if (bookings.length === 0) {
    return <p>No bookings.</p>;
  }

  return (
    <ul>
      {bookings.map((booking) => (
        <li key={booking.id}>
          <p>Event: {booking.eventId}</p>
          <p>Tickets: {booking.ticketCount}</p>
          <p>{formatPrice(booking.totalPriceCents)}</p>
          <p>{booking.status}</p>
        </li>
      ))}
    </ul>
  );
}

export default MyBookings;

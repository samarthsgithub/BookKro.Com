import { useEffect, useState } from 'react';
import { getErrorMessage } from '../../lib/errors';
import BookingCard from './BookingCard';
import { listMyBookings, type Booking } from './bookings.api';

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
        <BookingCard key={booking.id} booking={booking} />
      ))}
    </ul>
  );
}

export default MyBookings;

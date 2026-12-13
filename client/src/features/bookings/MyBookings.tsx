import { useEffect, useState } from 'react';
import ErrorMessage from '../../components/ErrorMessage';
import PageContainer from '../../components/PageContainer';
import Spinner from '../../components/Spinner';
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

  return (
    <PageContainer>
      <h1 className="mb-6 text-3xl font-extrabold text-slate-900">My bookings</h1>
      {renderContent()}
    </PageContainer>
  );

  function renderContent() {
    if (error) {
      return <ErrorMessage>{error}</ErrorMessage>;
    }

    if (bookings === null) {
      return <Spinner label="Loading bookings..." />;
    }

    if (bookings.length === 0) {
      return <p className="py-12 text-center text-slate-500">No bookings.</p>;
    }

    return (
      <ul className="flex flex-col gap-4">
        {bookings.map((booking) => (
          <BookingCard key={booking.id} booking={booking} />
        ))}
      </ul>
    );
  }
}

export default MyBookings;

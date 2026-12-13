import { Ticket } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ErrorMessage from '../../components/ErrorMessage';
import PageContainer from '../../components/PageContainer';
import Spinner from '../../components/Spinner';
import { getErrorMessage } from '../../lib/errors';
import BookingCard from './BookingCard';
import { listMyBookings, type Booking } from './bookings.api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

function isUpcoming(booking: Booking, now: Date) {
  // Without event details (older API) treat confirmed bookings as upcoming so they stay cancellable.
  return booking.status !== 'CANCELLED' && (!booking.event || new Date(booking.event.dateTime) > now);
}

const eventDate = (booking: Booking) => booking.event?.dateTime ?? '';

function MyBookings() {
  useDocumentTitle('My bookings');
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listMyBookings()
      .then((result) => setBookings(result.bookings))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  return (
    <PageContainer>
      <h1 className="text-3xl font-extrabold text-ink-900">My bookings</h1>
      <p className="mb-8 mt-1 text-slate-500">Your tickets, all in one place.</p>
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
      return (
        <div className="flex flex-col items-center gap-3 rounded-xl bg-white px-6 py-14 text-center shadow-sm ring-1 ring-black/5">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-500">
            <Ticket className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="text-lg font-semibold text-ink-900">No bookings yet</p>
          <p className="max-w-sm text-sm text-slate-500">When you book tickets, they'll show up here.</p>
          <Link
            to="/events"
            className="mt-2 rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            Browse events
          </Link>
        </div>
      );
    }

    const now = new Date();
    // Upcoming: soonest first. Past & cancelled: most recent event first.
    const upcoming = bookings
      .filter((b) => isUpcoming(b, now))
      .sort((a, b) => eventDate(a).localeCompare(eventDate(b)));
    const past = bookings
      .filter((b) => !isUpcoming(b, now))
      .sort((a, b) => eventDate(b).localeCompare(eventDate(a)));

    return (
      <div className="flex flex-col gap-10">
        {renderSection('upcoming', 'Upcoming', upcoming, 'No upcoming bookings.')}
        {past.length > 0 && renderSection('past', 'Past & cancelled', past)}
      </div>
    );
  }

  function renderSection(id: string, title: string, items: Booking[], emptyText?: string) {
    const headingId = `bookings-${id}`;
    return (
      <section aria-labelledby={headingId}>
        <h2 id={headingId} className="mb-4 flex items-center gap-2 text-lg font-bold text-ink-900">
          {title}
          <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-600">{items.length}</span>
        </h2>
        {items.length === 0 ? (
          <p className="text-sm text-slate-500">{emptyText}</p>
        ) : (
          <ul className="flex flex-col gap-4">
            {items.map((booking) => (
              <BookingCard key={booking.id} booking={booking} />
            ))}
          </ul>
        )}
      </section>
    );
  }
}

export default MyBookings;

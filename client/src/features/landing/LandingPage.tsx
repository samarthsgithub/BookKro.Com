import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ErrorMessage from '../../components/ErrorMessage';
import Spinner from '../../components/Spinner';
import { getErrorMessage } from '../../lib/errors';
import { useAuth } from '../auth/AuthContext';
import { CATEGORIES } from '../events/categories';
import { listEvents, type Event } from '../events/events.api';

function LandingPage() {
  const { accessToken } = useAuth();
  const [events, setEvents] = useState<Event[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!accessToken) {
      return;
    }
    listEvents()
      .then((result) => setEvents(result.events))
      .catch((err) => setError(getErrorMessage(err)));
  }, [accessToken]);

  return (
    <div>
      <h1>Discover live events near you</h1>

      <nav aria-label="Browse by category">
        {CATEGORIES.map((category) => (
          <Link key={category} to={`/events?category=${encodeURIComponent(category)}`}>
            {category}
          </Link>
        ))}
      </nav>

      {accessToken ? (
        <section>
          <h2>Recommended events</h2>
          {renderRecommended()}
        </section>
      ) : (
        <Link to="/login">Sign in</Link>
      )}
    </div>
  );

  function renderRecommended() {
    if (error) {
      return <ErrorMessage>{error}</ErrorMessage>;
    }

    if (events === null) {
      return <Spinner label="Loading events..." />;
    }

    if (events.length === 0) {
      return <p>No upcoming events yet.</p>;
    }

    return (
      <ul>
        {events.map((event) => (
          <li key={event.id}>{event.name}</li>
        ))}
      </ul>
    );
  }
}

export default LandingPage;

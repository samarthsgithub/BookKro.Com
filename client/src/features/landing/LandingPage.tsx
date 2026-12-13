import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { listEvents, type Event } from '../events/events.api';

function LandingPage() {
  const { accessToken } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);

  useEffect(() => {
    if (!accessToken) {
      return;
    }
    listEvents().then((result) => setEvents(result.events));
  }, [accessToken]);

  return (
    <div>
      <h1>Discover live events near you</h1>

      {accessToken ? (
        <section>
          <h2>Recommended events</h2>
          <ul>
            {events.map((event) => (
              <li key={event.id}>{event.name}</li>
            ))}
          </ul>
        </section>
      ) : (
        <Link to="/login">Sign in</Link>
      )}
    </div>
  );
}

export default LandingPage;

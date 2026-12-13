import { useEffect, useState } from 'react';
import ErrorMessage from '../../components/ErrorMessage';
import PageContainer from '../../components/PageContainer';
import Spinner from '../../components/Spinner';
import { getErrorMessage } from '../../lib/errors';
import { listEvents, type Event } from '../events/events.api';
import AdminEventForm from './AdminEventForm';
import AdminEventRow from './AdminEventRow';

function AdminEvents() {
  const [events, setEvents] = useState<Event[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listEvents()
      .then((result) => setEvents(result.events))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  function handleDeleted(id: string) {
    setEvents((current) => current?.filter((event) => event.id !== id) ?? current);
  }

  function handleCreated(created: Event) {
    setEvents((current) => [...(current ?? []), created]);
  }

  return (
    <PageContainer>
      <h1 className="mb-6 text-3xl font-extrabold text-slate-900">Manage events</h1>

      <div className="mb-8">
        <AdminEventForm onSaved={handleCreated} />
      </div>

      {renderContent()}
    </PageContainer>
  );

  function renderContent() {
    if (error) {
      return <ErrorMessage>{error}</ErrorMessage>;
    }

    if (events === null) {
      return <Spinner label="Loading events..." />;
    }

    if (events.length === 0) {
      return <p className="py-12 text-center text-slate-500">No events.</p>;
    }

    return (
      <ul className="flex flex-col gap-4">
        {events.map((event) => (
          <AdminEventRow key={event.id} event={event} onDeleted={handleDeleted} />
        ))}
      </ul>
    );
  }
}

export default AdminEvents;

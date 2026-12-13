import { CalendarPlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import ErrorMessage from '../../components/ErrorMessage';
import PageContainer from '../../components/PageContainer';
import Spinner from '../../components/Spinner';
import { getErrorMessage } from '../../lib/errors';
import { listEvents, type Event } from '../events/events.api';
import AdminEventForm from './AdminEventForm';
import AdminEventRow from './AdminEventRow';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

function AdminEvents() {
  useDocumentTitle('Manage events');
  const [events, setEvents] = useState<Event[] | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  useEffect(() => {
    listEvents()
      .then((result) => {
        setEvents(result.events);
        setTotal(result.total);
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  function handleDeleted(id: string) {
    setEvents((current) => current?.filter((event) => event.id !== id) ?? current);
    setTotal((count) => count - 1);
  }

  function handleCreated(created: Event) {
    setEvents((current) => [created, ...(current ?? [])]);
    setTotal((count) => count + 1);
  }

  async function handleLoadMore() {
    setIsLoadingMore(true);
    try {
      const result = await listEvents({ page: page + 1 });
      setEvents((current) => [...(current ?? []), ...result.events]);
      setTotal(result.total);
      setPage(page + 1);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoadingMore(false);
    }
  }

  return (
    <PageContainer>
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-ink-900">Manage events</h1>
        <p className="mt-1 text-slate-500">Create events, adjust seats, and keep listings up to date.</p>
      </div>

      <div className="mb-10">
        <AdminEventForm onSaved={handleCreated} />
      </div>

      <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-ink-900">
        Upcoming events
        {events !== null && (
          <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-600">{total}</span>
        )}
      </h2>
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
      return (
        <div className="flex flex-col items-center gap-2 rounded-xl bg-white px-6 py-12 text-center shadow-sm ring-1 ring-black/5">
          <CalendarPlus className="h-10 w-10 text-slate-300" aria-hidden="true" />
          <p className="font-semibold text-ink-900">No events yet.</p>
          <p className="text-sm text-slate-500">Use the form above to publish the first one.</p>
        </div>
      );
    }

    return (
      <>
        <ul className="flex flex-col gap-3">
          {events.map((event) => (
            <AdminEventRow key={event.id} event={event} onDeleted={handleDeleted} />
          ))}
        </ul>
        {events.length < total && (
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={handleLoadMore}
              disabled={isLoadingMore}
              className="rounded-lg bg-white px-6 py-2.5 text-sm font-semibold text-ink-900 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50 disabled:opacity-60"
            >
              {isLoadingMore ? 'Loading...' : `Load more (${total - events.length} more)`}
            </button>
          </div>
        )}
      </>
    );
  }
}

export default AdminEvents;

import { Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ErrorMessage from '../../components/ErrorMessage';
import PageContainer from '../../components/PageContainer';
import Spinner from '../../components/Spinner';
import { getErrorMessage } from '../../lib/errors';
import { CATEGORIES } from './categories';
import EventCard from './EventCard';
import { listEvents, searchEvents, type ListEventsResult, type Event } from './events.api';

const inputClasses =
  'w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 shadow-sm transition focus:border-fuchsia-500 focus:ring-2 focus:ring-fuchsia-500/30';

function EventList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const nameParam = searchParams.get('name') ?? '';
  const categoryParam = searchParams.get('category') ?? '';
  const [events, setEvents] = useState<Event[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState(nameParam);
  const [category, setCategory] = useState(categoryParam);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  function loadEvents(request: Promise<ListEventsResult>) {
    setError(null);
    request.then((result) => setEvents(result.events)).catch((err) => setError(getErrorMessage(err)));
  }

  useEffect(() => {
    setName(nameParam);
    setCategory(categoryParam);
    const hasFilter = nameParam !== '' || categoryParam !== '';
    loadEvents(hasFilter ? searchEvents({ name: nameParam, category: categoryParam }) : listEvents());
  }, [nameParam, categoryParam]);

  function selectCategory(value: string) {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value) {
        next.set('category', value);
      } else {
        next.delete('category');
      }
      return next;
    });
  }

  function handleClear() {
    setName('');
    setCategory('');
    setDateFrom('');
    setDateTo('');
    loadEvents(listEvents());
  }

  function handleSubmit() {
    const filters = { name, category, dateFrom, dateTo };
    const hasFilter = Object.values(filters).some((value) => value !== '');
    loadEvents(hasFilter ? searchEvents(filters) : listEvents());
  }

  return (
    <PageContainer>
      <h1 className="mb-6 text-3xl font-extrabold text-slate-900">Upcoming events</h1>

      <div>
        {['', ...CATEGORIES].map((value) => (
          <button
            key={value || 'all'}
            type="button"
            aria-pressed={categoryParam === value}
            onClick={() => selectCategory(value)}
          >
            {value || 'All'}
          </button>
        ))}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit();
        }}
        className="mb-8 grid grid-cols-1 gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-md sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
      >
        <div className="flex flex-col gap-1">
          <label htmlFor="filter-name" className="text-xs font-semibold text-slate-500">
            Name
          </label>
          <input
            id="filter-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={inputClasses}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="filter-category" className="text-xs font-semibold text-slate-500">
            Category
          </label>
          <input
            id="filter-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className={inputClasses}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="filter-date-from" className="text-xs font-semibold text-slate-500">
            From
          </label>
          <input
            id="filter-date-from"
            type="date"
            value={dateFrom}
            onChange={(event) => setDateFrom(event.target.value)}
            className={inputClasses}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="filter-date-to" className="text-xs font-semibold text-slate-500">
            To
          </label>
          <input
            id="filter-date-to"
            type="date"
            value={dateTo}
            onChange={(event) => setDateTo(event.target.value)}
            className={inputClasses}
          />
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:shadow-md"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            Search
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Clear
          </button>
        </div>
      </form>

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
      return <p className="py-12 text-center text-slate-500">No upcoming events.</p>;
    }

    return (
      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </ul>
    );
  }
}

export default EventList;

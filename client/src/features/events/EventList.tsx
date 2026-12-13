import { Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ErrorMessage from '../../components/ErrorMessage';
import PageContainer from '../../components/PageContainer';
import Spinner from '../../components/Spinner';
import { endOfLocalDayIso, startOfLocalDayIso } from '../../lib/dateTime';
import { getErrorMessage } from '../../lib/errors';
import { CATEGORIES } from './categories';
import EventCard from './EventCard';
import { listEvents, searchEvents, type ListEventsResult, type Event } from './events.api';

const inputClasses =
  'w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 shadow-sm transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30';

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
    const filters = {
      name,
      category,
      dateFrom: dateFrom && startOfLocalDayIso(dateFrom),
      dateTo: dateTo && endOfLocalDayIso(dateTo),
    };
    const hasFilter = Object.values(filters).some((value) => value !== '');
    loadEvents(hasFilter ? searchEvents(filters) : listEvents());
  }

  return (
    <div>
      <section className="bg-ink-900">
        <div className="mx-auto max-w-6xl px-4 pb-6 pt-8 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-extrabold text-white">Upcoming events</h1>
          <p className="mt-1 text-sm text-white/60">Find something worth leaving the house for.</p>

          <div className="scrollbar-none -mx-4 mt-5 flex gap-2 overflow-x-auto px-4">
            {['', ...CATEGORIES].map((value) => {
              const isActive = categoryParam === value;
              return (
                <button
                  key={value || 'all'}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => selectCategory(value)}
                  className={`flex-none rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                    isActive
                      ? 'border-brand-500 bg-brand-500 text-white'
                      : 'border-white/20 text-white/80 hover:border-white/50 hover:text-white'
                  }`}
                >
                  {value || 'All'}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <PageContainer>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            handleSubmit();
          }}
          className="mb-8 grid grid-cols-1 gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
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
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand-500 px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600"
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
    </div>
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
        <p className="rounded-xl bg-white py-12 text-center text-slate-500 shadow-sm ring-1 ring-black/5">
          No upcoming events.
        </p>
      );
    }

    return (
      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {events.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </ul>
    );
  }
}

export default EventList;

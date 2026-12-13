import { CalendarSearch, Search, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import ErrorMessage from '../../components/ErrorMessage';
import PageContainer from '../../components/PageContainer';
import Spinner from '../../components/Spinner';
import { endOfLocalDayIso, startOfLocalDayIso } from '../../lib/dateTime';
import { getErrorMessage } from '../../lib/errors';
import { CATEGORIES } from './categories';
import EventCard from './EventCard';
import { listEvents, searchEvents, type Event, type ListEventsResult } from './events.api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

/** Filters edited in the form. Kept in the URL (as typed) so results survive reloads and can be shared. */
interface FormFilters {
  name: string;
  venue: string;
  from: string;
  to: string;
  min: string;
  max: string;
}

const FORM_KEYS: (keyof FormFilters)[] = ['name', 'venue', 'from', 'to', 'min', 'max'];

function readFormFilters(params: URLSearchParams): FormFilters {
  return {
    name: params.get('name') ?? '',
    venue: params.get('venue') ?? '',
    from: params.get('from') ?? '',
    to: params.get('to') ?? '',
    min: params.get('min') ?? '',
    max: params.get('max') ?? '',
  };
}

const toCents = (dollars: string) => (dollars.trim() === '' ? undefined : Math.round(Number(dollars) * 100));
const orUndefined = (value: string) => (value.trim() === '' ? undefined : value.trim());

function validate(filters: FormFilters): string | null {
  if (filters.from && filters.to && filters.from > filters.to) {
    return 'The "From" date must be on or before the "To" date.';
  }
  if (filters.min && filters.max && Number(filters.min) > Number(filters.max)) {
    return 'Min price must not be more than max price.';
  }
  return null;
}

function fetchPage(filters: FormFilters, category: string, page: number): Promise<ListEventsResult> {
  const hasFilter = category !== '' || FORM_KEYS.some((key) => filters[key].trim() !== '');
  if (!hasFilter) {
    return page > 1 ? listEvents({ page }) : listEvents();
  }
  return searchEvents({
    name: orUndefined(filters.name),
    venue: orUndefined(filters.venue),
    category: orUndefined(category),
    dateFrom: filters.from ? startOfLocalDayIso(filters.from) : undefined,
    dateTo: filters.to ? endOfLocalDayIso(filters.to) : undefined,
    priceMin: toCents(filters.min),
    priceMax: toCents(filters.max),
    page,
  });
}

const inputClasses =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30';
const labelClasses = 'text-xs font-semibold text-slate-500';

function EventList() {
  useDocumentTitle('Events');
  const [searchParams, setSearchParams] = useSearchParams();
  const paramsKey = searchParams.toString();
  const category = searchParams.get('category') ?? '';

  const [draft, setDraft] = useState<FormFilters>(() => readFormFilters(searchParams));
  const [formError, setFormError] = useState<string | null>(null);
  // Bumped to re-run the current search (e.g. pressing Search without changing anything).
  const [reloadKey, setReloadKey] = useState(0);

  const [events, setEvents] = useState<Event[] | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(paramsKey);
    const applied = readFormFilters(params);
    setDraft(applied);
    setEvents(null);
    setError(null);
    let ignore = false;
    fetchPage(applied, params.get('category') ?? '', 1)
      .then((result) => {
        if (ignore) return;
        setEvents(result.events);
        setTotal(result.total);
        setPage(1);
      })
      .catch((err) => !ignore && setError(getErrorMessage(err)));
    return () => {
      ignore = true;
    };
  }, [paramsKey, reloadKey]);

  function updateDraft(key: keyof FormFilters, value: string) {
    setFormError(null);
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function applyParams(next: URLSearchParams) {
    if (next.toString() === paramsKey) {
      setReloadKey((key) => key + 1);
    } else {
      setSearchParams(next);
    }
  }

  function handleSubmit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    const problem = validate(draft);
    if (problem) {
      setFormError(problem);
      return;
    }
    const next = new URLSearchParams();
    for (const key of FORM_KEYS) {
      const value = draft[key].trim();
      if (value) next.set(key, value);
    }
    if (category) next.set('category', category);
    applyParams(next);
  }

  function handleClear() {
    setFormError(null);
    setDraft(readFormFilters(new URLSearchParams()));
    applyParams(new URLSearchParams());
  }

  function selectCategory(value: string) {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set('category', value);
    } else {
      next.delete('category');
    }
    setSearchParams(next);
  }

  async function handleLoadMore() {
    setIsLoadingMore(true);
    try {
      const result = await fetchPage(readFormFilters(searchParams), category, page + 1);
      setEvents((current) => [...(current ?? []), ...result.events]);
      setTotal(result.total);
      setPage(page + 1);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoadingMore(false);
    }
  }

  const hasActiveFilters = paramsKey !== '';

  return (
    <div>
      <section className="bg-ink-900">
        <div className="mx-auto max-w-6xl px-4 pb-6 pt-8 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-extrabold text-white">Upcoming events</h1>
          <p className="mt-1 text-sm text-white/60">Find something worth leaving the house for.</p>

          <div
            role="group"
            aria-label="Category"
            className="scrollbar-none -mx-4 mt-5 flex gap-2 overflow-x-auto px-4"
          >
            {['', ...CATEGORIES].map((value) => {
              const isActive = category === value;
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
          onSubmit={handleSubmit}
          noValidate
          className="mb-6 rounded-xl bg-white p-4 shadow-sm ring-1 ring-black/5"
        >
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
            <div className="col-span-2 flex flex-col gap-1 md:col-span-1 lg:col-span-2">
              <label htmlFor="filter-name" className={labelClasses}>
                Event name
              </label>
              <input
                id="filter-name"
                type="search"
                placeholder="e.g. Jazz"
                value={draft.name}
                onChange={(e) => updateDraft('name', e.target.value)}
                className={inputClasses}
              />
            </div>
            <div className="col-span-2 flex flex-col gap-1 md:col-span-1">
              <label htmlFor="filter-venue" className={labelClasses}>
                Venue
              </label>
              <input
                id="filter-venue"
                type="search"
                placeholder="e.g. Arena"
                value={draft.venue}
                onChange={(e) => updateDraft('venue', e.target.value)}
                className={inputClasses}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="filter-date-from" className={labelClasses}>
                From
              </label>
              <input
                id="filter-date-from"
                type="date"
                value={draft.from}
                onChange={(e) => updateDraft('from', e.target.value)}
                className={inputClasses}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="filter-date-to" className={labelClasses}>
                To
              </label>
              <input
                id="filter-date-to"
                type="date"
                min={draft.from || undefined}
                value={draft.to}
                onChange={(e) => updateDraft('to', e.target.value)}
                className={inputClasses}
              />
            </div>
            <div className="flex flex-col gap-1 lg:col-start-4 lg:row-start-2">
              <label htmlFor="filter-price-min" className={labelClasses}>
                Min price ($)
              </label>
              <input
                id="filter-price-min"
                type="number"
                inputMode="decimal"
                min={0}
                step="0.01"
                placeholder="0"
                value={draft.min}
                onChange={(e) => updateDraft('min', e.target.value)}
                className={inputClasses}
              />
            </div>
            <div className="flex flex-col gap-1 lg:row-start-2">
              <label htmlFor="filter-price-max" className={labelClasses}>
                Max price ($)
              </label>
              <input
                id="filter-price-max"
                type="number"
                inputMode="decimal"
                min={0}
                step="0.01"
                placeholder="Any"
                value={draft.max}
                onChange={(e) => updateDraft('max', e.target.value)}
                className={inputClasses}
              />
            </div>
            <div className="col-span-2 flex items-end gap-2 md:col-span-3 lg:col-span-1 lg:col-start-6 lg:row-start-2">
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
                className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                Clear
              </button>
            </div>
          </div>
          {formError && (
            <p role="alert" className="mt-3 text-sm font-medium text-rose-600">
              {formError}
            </p>
          )}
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
        <div className="flex flex-col items-center gap-2 rounded-xl bg-white px-6 py-14 text-center shadow-sm ring-1 ring-black/5">
          <CalendarSearch className="h-10 w-10 text-slate-300" aria-hidden="true" />
          <p className="text-lg font-semibold text-ink-900">No upcoming events.</p>
          <p className="text-sm text-slate-500">
            {hasActiveFilters ? 'Nothing matches these filters. Try widening your search.' : 'New events are added regularly, so check back soon.'}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClear}
              className="mt-2 text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              Clear all filters
            </button>
          )}
        </div>
      );
    }

    return (
      <>
        <p className="mb-4 text-sm text-slate-500" aria-live="polite">
          {total} {total === 1 ? 'event' : 'events'}
        </p>
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </ul>
        {events.length < total && (
          <div className="mt-8 flex justify-center">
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

export default EventList;

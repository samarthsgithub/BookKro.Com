import { ArrowRight, CalendarClock, ChevronRight, PartyPopper, Search, Ticket } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ErrorMessage from '../../components/ErrorMessage';
import Spinner from '../../components/Spinner';
import { getErrorMessage } from '../../lib/errors';
import { formatPrice } from '../../lib/formatPrice';
import { useAuth } from '../auth/AuthContext';
import { CATEGORIES } from '../events/categories';
import { getCategoryStyle } from '../events/categoryStyles';
import EventPoster from '../events/EventPoster';
import { listEvents, type Event } from '../events/events.api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

const HOW_IT_WORKS = [
  { Icon: Search, title: 'Discover', text: 'Browse concerts, comedy, sports and more happening near you.' },
  { Icon: Ticket, title: 'Book', text: 'Pick your seats count and confirm in a couple of taps.' },
  { Icon: PartyPopper, title: 'Enjoy', text: 'Your bookings live in one place — cancel anytime before the show.' },
];

function LandingPage() {
  useDocumentTitle();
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
      <section className="relative overflow-hidden bg-ink-900">
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-brand-500/30 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-purple-600/25 blur-3xl" aria-hidden="true" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:py-24 lg:px-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-brand-500">
              Concerts · Comedy · Sports · Theatre
            </p>
            <h1 className="mt-3 text-4xl font-extrabold leading-tight text-white sm:text-5xl">
              Discover live events <span className="text-brand-500">near you</span>
            </h1>
            <p className="mt-4 max-w-md text-lg text-white/70">
              From sold-out gigs to Sunday workshops — find what's on and grab your tickets before they're gone.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/events"
                className="flex items-center gap-2 rounded-lg bg-brand-500 px-6 py-3 font-semibold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-600"
              >
                Browse events
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              {!accessToken && (
                <Link
                  to="/register"
                  className="rounded-lg border border-white/25 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
                >
                  Create account
                </Link>
              )}
            </div>
          </div>

          <div className="relative hidden h-80 md:block" aria-hidden="true">
            <div className="absolute left-8 top-6 w-44 -rotate-6 shadow-2xl">
              <EventPoster category="Comedy" eventCode="Stand-up" />
            </div>
            <div className="absolute left-1/2 top-0 z-10 w-48 -translate-x-1/2 shadow-2xl">
              <EventPoster category="Music" eventCode="Live gig" />
            </div>
            <div className="absolute right-8 top-6 w-44 rotate-6 shadow-2xl">
              <EventPoster category="Sports" eventCode="Match day" />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <section className="py-10">
          <h2 className="text-2xl font-bold text-ink-900">Explore by category</h2>
          <nav aria-label="Browse by category" className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {CATEGORIES.map((category) => {
              const { gradient, Icon } = getCategoryStyle(category);
              return (
                <Link
                  key={category}
                  to={`/events?category=${encodeURIComponent(category)}`}
                  className={`group relative flex h-28 flex-col justify-between overflow-hidden rounded-xl bg-gradient-to-br ${gradient} p-4 text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-xl`}
                >
                  <Icon className="h-7 w-7 opacity-90" aria-hidden="true" />
                  <span className="flex items-center justify-between font-semibold">
                    {category}
                    <ChevronRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </nav>
        </section>

        {accessToken ? (
          <section className="py-6">
            <div className="flex items-end justify-between">
              <h2 className="text-2xl font-bold text-ink-900">Recommended events</h2>
              <Link to="/events" className="flex items-center text-sm font-semibold text-brand-600 hover:text-brand-700">
                See all
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-5">{renderRecommended()}</div>
          </section>
        ) : (
          <section className="my-6 flex flex-col items-start gap-5 rounded-2xl bg-gradient-to-r from-brand-500 to-brand-700 p-8 text-white shadow-lg sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold">See what's on for you</h2>
              <p className="mt-1 text-white/85">Sign in to see recommended events, book tickets and manage your bookings.</p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/login"
                className="rounded-lg bg-white px-6 py-2.5 font-semibold text-brand-600 shadow transition hover:bg-brand-50"
              >
                Sign in
              </Link>
              <Link to="/register" className="text-sm font-medium text-white/90 underline-offset-4 hover:underline">
                New here? Create an account
              </Link>
            </div>
          </section>
        )}

        <section className="py-10">
          <h2 className="text-2xl font-bold text-ink-900">How it works</h2>
          <ol className="mt-5 grid gap-4 sm:grid-cols-3">
            {HOW_IT_WORKS.map(({ Icon, title, text }, index) => (
              <li key={title} className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-black/5">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Step {index + 1}</p>
                <p className="text-lg font-bold text-ink-900">{title}</p>
                <p className="mt-1 text-sm text-slate-500">{text}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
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
      return (
        <p className="rounded-xl bg-white py-12 text-center text-slate-500 shadow-sm ring-1 ring-black/5">
          No upcoming events yet — check back soon.
        </p>
      );
    }

    return (
      <ul className="scrollbar-none -mx-4 flex gap-5 overflow-x-auto px-4 pb-2">
        {events.map((event) => (
          <li key={event.id} className="w-40 flex-none sm:w-48">
            <Link to={`/events?${new URLSearchParams({ name: event.name })}`} className="group block">
              <div className="transition group-hover:-translate-y-1 group-hover:shadow-xl">
                <EventPoster category={event.category} eventCode={event.eventCode} dimmed={event.seatsAvailable <= 0} />
              </div>
              <p className="mt-2 truncate font-semibold text-ink-900 group-hover:text-brand-600">{event.name}</p>
              <p className="truncate text-sm text-slate-500">{event.venue}</p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                {new Date(event.dateTime).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
                <span aria-hidden="true">·</span>
                {formatPrice(event.priceCents)}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    );
  }
}

export default LandingPage;

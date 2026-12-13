import { Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CATEGORIES } from '../features/events/categories';

function Footer() {
  return (
    <footer className="mt-16 bg-ink-900 text-white/60">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6 lg:px-8">
        <div>
          <p className="flex items-center gap-2 text-lg font-extrabold text-white">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-500">
              <Ticket className="h-4 w-4" aria-hidden="true" />
            </span>
            ticketly
          </p>
          <p className="mt-3 text-sm">Book tickets for concerts, comedy, sports, theatre and workshops — in seconds.</p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-white/40">Browse</p>
          <ul className="mt-3 space-y-2 text-sm">
            {CATEGORIES.map((category) => (
              <li key={category}>
                <Link to={`/events?category=${encodeURIComponent(category)}`} className="hover:text-white">
                  {category}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-white/40">Your account</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link to="/my-bookings" className="hover:text-white">
                My bookings
              </Link>
            </li>
            <li>
              <Link to="/events" className="hover:text-white">
                All events
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/40">
        © {new Date().getFullYear()} Ticketly. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;

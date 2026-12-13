import { CalendarDays, LogOut, ShieldCheck, Ticket, UserPlus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';

const linkClasses =
  'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-white/90 transition hover:bg-white/15 hover:text-white';

function NavBar() {
  const { accessToken, isAdmin, logout } = useAuth();
  const isLoggedIn = Boolean(accessToken);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate(`/events?${new URLSearchParams({ name: query.trim() })}`);
  }

  return (
    <nav className="bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 shadow-lg">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 text-lg font-extrabold text-white">
          <Ticket className="h-6 w-6" aria-hidden="true" />
          Ticketly
        </Link>

        <form role="search" onSubmit={handleSearch}>
          <input
            type="search"
            aria-label="Search events"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>

        <div className="flex flex-wrap items-center gap-1">
          <Link to="/events" className={linkClasses}>
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            Events
          </Link>

          {isLoggedIn ? (
            <>
              <Link to="/my-bookings" className={linkClasses}>
                <Ticket className="h-4 w-4" aria-hidden="true" />
                My Bookings
              </Link>
              {isAdmin && (
                <Link to="/admin" className={linkClasses}>
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Admin
                </Link>
              )}
              <button
                type="button"
                onClick={() => logout()}
                className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-white/25"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={linkClasses}>
                Login
              </Link>
              <Link
                to="/register"
                className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-fuchsia-700 shadow-sm transition hover:bg-white/90"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default NavBar;

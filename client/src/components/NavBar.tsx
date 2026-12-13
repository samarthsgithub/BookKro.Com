import { CalendarDays, LogOut, Search, ShieldCheck, Ticket } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';

function subNavClasses({ isActive }: { isActive: boolean }) {
  return `flex items-center gap-1.5 border-b-2 px-1 py-2.5 text-sm font-medium transition ${
    isActive ? 'border-brand-500 text-white' : 'border-transparent text-white/70 hover:text-white'
  }`;
}

function NavBar() {
  const { accessToken, isAdmin, logout } = useAuth();
  const isLoggedIn = Boolean(accessToken);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  async function handleLogout() {
    // Leave first: if the token were cleared while a protected page is mounted, its RequireAuth
    // would redirect to /login instead.
    navigate('/', { replace: true });
    await logout();
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate(`/events?${new URLSearchParams({ name: query.trim() })}`);
  }

  return (
    <header className="sticky top-0 z-30 shadow-md">
      <div className="bg-ink-700">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500">
              <Ticket className="h-5 w-5" aria-hidden="true" />
            </span>
            ticketly
          </Link>

          <form role="search" onSubmit={handleSearch} className="order-last w-full md:order-none md:max-w-lg md:flex-1">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search events"
                placeholder="Search for concerts, comedy shows, workshops…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full rounded-md border-0 bg-white py-2 pl-9 pr-3 text-sm text-ink-900 placeholder:text-slate-400 focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </form>

          <div className="ml-auto flex items-center gap-2">
            {isLoggedIn ? (
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-md border border-white/25 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-white/10"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Log out
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-md bg-brand-500 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-brand-600"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-md px-3 py-1.5 text-sm font-medium text-white/85 transition hover:text-white"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      <nav aria-label="Main" className="bg-ink-800">
        <div className="scrollbar-none mx-auto flex max-w-6xl gap-6 overflow-x-auto px-4 sm:px-6 lg:px-8">
          <NavLink to="/events" className={subNavClasses}>
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            Events
          </NavLink>
          {isLoggedIn && (
            <NavLink to="/my-bookings" className={subNavClasses}>
              <Ticket className="h-4 w-4" aria-hidden="true" />
              My Bookings
            </NavLink>
          )}
          {isLoggedIn && isAdmin && (
            <NavLink to="/admin" className={subNavClasses}>
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Admin
            </NavLink>
          )}
        </div>
      </nav>
    </header>
  );
}

export default NavBar;

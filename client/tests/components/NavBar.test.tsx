import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import NavBar from '../../src/components/NavBar';
import { useAuth } from '../../src/features/auth/AuthContext';

vi.mock('../../src/features/auth/AuthContext');

function LocationProbe() {
  const location = useLocation();
  return <p>at: {location.pathname + location.search}</p>;
}

describe('NavBar', () => {
  it('shows Login and Register links when logged out', () => {
    vi.mocked(useAuth).mockReturnValue({
      accessToken: null,
      isAdmin: false, isRestoring: false,
      login: vi.fn(),
      logout: vi.fn(),
    });

    render(<NavBar />, { wrapper: MemoryRouter });

    expect(screen.getByRole('link', { name: /login/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /register/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /my bookings/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /log out/i })).not.toBeInTheDocument();
  });

  it('shows My Bookings and Logout, but not Admin, for a logged-in non-admin', () => {
    vi.mocked(useAuth).mockReturnValue({
      accessToken: 'token',
      isAdmin: false, isRestoring: false,
      login: vi.fn(),
      logout: vi.fn(),
    });

    render(<NavBar />, { wrapper: MemoryRouter });

    expect(screen.getByRole('link', { name: /my bookings/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /log out/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /admin/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /login/i })).not.toBeInTheDocument();
  });

  it('shows an Admin link for a logged-in admin', () => {
    vi.mocked(useAuth).mockReturnValue({
      accessToken: 'token',
      isAdmin: true, isRestoring: false,
      login: vi.fn(),
      logout: vi.fn(),
    });

    render(<NavBar />, { wrapper: MemoryRouter });

    expect(screen.getByRole('link', { name: /admin/i })).toBeInTheDocument();
  });

  it('links Events to the /events page', () => {
    vi.mocked(useAuth).mockReturnValue({
      accessToken: null,
      isAdmin: false, isRestoring: false,
      login: vi.fn(),
      logout: vi.fn(),
    });

    render(<NavBar />, { wrapper: MemoryRouter });

    expect(screen.getByRole('link', { name: /^events$/i })).toHaveAttribute('href', '/events');
  });

  it('submitting the search box navigates to /events with the query as ?name=', async () => {
    vi.mocked(useAuth).mockReturnValue({
      accessToken: 'token',
      isAdmin: false, isRestoring: false,
      login: vi.fn(),
      logout: vi.fn(),
    });
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/']}>
        <NavBar />
        <Routes>
          <Route path="*" element={<LocationProbe />} />
        </Routes>
      </MemoryRouter>,
    );
    await user.type(screen.getByRole('searchbox', { name: /search events/i }), 'Jazz Night{Enter}');

    expect(await screen.findByText('at: /events?name=Jazz+Night')).toBeInTheDocument();
  });

  it('calls logout when Log out is clicked', async () => {
    const logout = vi.fn();
    vi.mocked(useAuth).mockReturnValue({
      accessToken: 'token',
      isAdmin: false, isRestoring: false,
      login: vi.fn(),
      logout,
    });
    const user = userEvent.setup();

    render(<NavBar />, { wrapper: MemoryRouter });
    await user.click(screen.getByRole('button', { name: /log out/i }));

    expect(logout).toHaveBeenCalled();
  });

  it('returns to the home page after logging out', async () => {
    vi.mocked(useAuth).mockReturnValue({
      accessToken: 'token',
      isAdmin: false, isRestoring: false,
      login: vi.fn(),
      logout: vi.fn().mockResolvedValue(undefined),
    });
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/my-bookings']}>
        <NavBar />
        <LocationProbe />
      </MemoryRouter>,
    );
    await user.click(screen.getByRole('button', { name: /log out/i }));

    expect(await screen.findByText('at: /')).toBeInTheDocument();
  });
});

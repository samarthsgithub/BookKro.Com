import { Link } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';

function NavBar() {
  const { accessToken, isAdmin, logout } = useAuth();
  const isLoggedIn = Boolean(accessToken);

  return (
    <nav>
      <Link to="/">Events</Link>

      {isLoggedIn ? (
        <>
          <Link to="/my-bookings">My Bookings</Link>
          {isAdmin && <Link to="/admin">Admin</Link>}
          <button type="button" onClick={() => logout()}>
            Log out
          </button>
        </>
      ) : (
        <>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </>
      )}
    </nav>
  );
}

export default NavBar;

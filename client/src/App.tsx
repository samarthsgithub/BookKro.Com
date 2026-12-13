import { BrowserRouter, Route, Routes } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import Footer from './components/Footer';
import NavBar from './components/NavBar';
import NotFound from './components/NotFound';
import ScrollToTop from './components/ScrollToTop';
import AdminEvents from './features/admin/AdminEvents';
import { AuthProvider } from './features/auth/AuthContext';
import LoginForm from './features/auth/LoginForm';
import RedirectIfAuthenticated from './features/auth/RedirectIfAuthenticated';
import RegisterForm from './features/auth/RegisterForm';
import RequireAuth from './features/auth/RequireAuth';
import MyBookings from './features/bookings/MyBookings';
import EventList from './features/events/EventList';
import LandingPage from './features/landing/LandingPage';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="flex min-h-screen flex-col">
          <NavBar />
          <main className="flex-1">
            <ErrorBoundary>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/events" element={<RequireAuth><EventList /></RequireAuth>} />
              <Route path="/login" element={<RedirectIfAuthenticated><LoginForm /></RedirectIfAuthenticated>} />
              <Route path="/register" element={<RedirectIfAuthenticated><RegisterForm /></RedirectIfAuthenticated>} />
              <Route path="/my-bookings" element={<RequireAuth><MyBookings /></RequireAuth>} />
              <Route path="/admin" element={<RequireAuth><AdminEvents /></RequireAuth>} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            </ErrorBoundary>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

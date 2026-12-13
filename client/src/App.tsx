import { BrowserRouter, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import AdminEvents from './features/admin/AdminEvents';
import { AuthProvider } from './features/auth/AuthContext';
import LoginForm from './features/auth/LoginForm';
import RegisterForm from './features/auth/RegisterForm';
import MyBookings from './features/bookings/MyBookings';
import EventList from './features/events/EventList';
import LandingPage from './features/landing/LandingPage';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NavBar />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/events" element={<EventList />} />
          <Route path="/login" element={<LoginForm />} />
          <Route path="/register" element={<RegisterForm />} />
          <Route path="/my-bookings" element={<MyBookings />} />
          <Route path="/admin" element={<AdminEvents />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

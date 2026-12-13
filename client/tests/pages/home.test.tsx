import { render, screen } from '@testing-library/react';
import App from '../../src/App';
import * as eventsApi from '../../src/features/events/events.api';

vi.mock('../../src/features/events/events.api');

describe('App', () => {
  it('renders the landing page at /', () => {
    window.history.pushState({}, '', '/');

    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: /discover/i })).toBeInTheDocument();
  });

  it('renders the event list at /events', () => {
    vi.mocked(eventsApi.listEvents).mockImplementation(() => new Promise(() => {}));
    window.history.pushState({}, '', '/events');

    render(<App />);

    expect(screen.getByText(/loading events/i)).toBeInTheDocument();
  });
});

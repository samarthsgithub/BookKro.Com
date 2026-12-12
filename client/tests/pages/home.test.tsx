import { render, screen } from '@testing-library/react';
import App from '../../src/App';
import * as eventsApi from '../../src/features/events/events.api';

vi.mock('../../src/features/events/events.api');

describe('App', () => {
  it('renders the event list at /', () => {
    vi.mocked(eventsApi.listEvents).mockImplementation(() => new Promise(() => {}));

    render(<App />);

    expect(screen.getByText(/loading events/i)).toBeInTheDocument();
  });
});

import { render, screen } from '@testing-library/react';
import EventList from '../../../src/features/events/EventList';
import * as eventsApi from '../../../src/features/events/events.api';

vi.mock('../../../src/features/events/events.api');

describe('EventList', () => {
  it('shows a loading state while events are being fetched', () => {
    vi.mocked(eventsApi.listEvents).mockImplementation(() => new Promise(() => {}));

    render(<EventList />);

    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });
});

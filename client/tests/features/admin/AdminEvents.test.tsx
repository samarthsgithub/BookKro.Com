import { render, screen } from '@testing-library/react';
import AdminEvents from '../../../src/features/admin/AdminEvents';
import * as eventsApi from '../../../src/features/events/events.api';

vi.mock('../../../src/features/events/events.api');

describe('AdminEvents', () => {
  it('lists events fetched from listEvents', async () => {
    vi.mocked(eventsApi.listEvents).mockResolvedValue({
      events: [
        {
          id: '1',
          eventCode: 'EVT1',
          name: 'Concert',
          venue: 'Arena',
          category: 'Music',
          dateTime: '2026-06-01T20:00:00.000Z',
          priceCents: 2500,
          seatsAvailable: 100,
        },
      ],
      page: 1,
      limit: 10,
      total: 1,
    });

    render(<AdminEvents />);

    expect(await screen.findByText('Concert')).toBeInTheDocument();
  });

  it('shows the server error message when listEvents fails', async () => {
    vi.mocked(eventsApi.listEvents).mockRejectedValue({
      response: { data: { error: { code: 'INTERNAL_ERROR', message: 'Something went wrong on our end.' } } },
    });

    render(<AdminEvents />);

    expect(await screen.findByText(/something went wrong on our end/i)).toBeInTheDocument();
  });
});

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminEvents from '../../../src/features/admin/AdminEvents';
import * as eventsApi from '../../../src/features/events/events.api';

vi.mock('../../../src/features/events/events.api');

const soleEvent = {
  id: '1',
  eventCode: 'EVT1',
  name: 'Concert',
  venue: 'Arena',
  category: 'Music',
  dateTime: '2026-06-01T20:00:00.000Z',
  priceCents: 2500,
  seatsAvailable: 100,
};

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

  it('removes a deleted event from the list', async () => {
    vi.mocked(eventsApi.listEvents).mockResolvedValue({
      events: [soleEvent],
      page: 1,
      limit: 10,
      total: 1,
    });
    vi.mocked(eventsApi.deleteEvent).mockResolvedValue(undefined);
    const user = userEvent.setup();

    render(<AdminEvents />);
    await screen.findByText('Concert');
    await user.click(screen.getByRole('button', { name: /^delete$/i }));
    await user.click(screen.getByRole('button', { name: /yes, delete/i }));

    expect(await screen.findByText(/no events/i)).toBeInTheDocument();
  });

  it('adds a newly created event to the list', async () => {
    vi.mocked(eventsApi.listEvents).mockResolvedValue({ events: [], page: 1, limit: 10, total: 0 });
    vi.mocked(eventsApi.createEvent).mockResolvedValue(soleEvent);
    const user = userEvent.setup();

    render(<AdminEvents />);
    await screen.findByText(/no events/i);
    await user.type(screen.getByLabelText(/event code/i), 'EVT1');
    await user.type(screen.getByLabelText(/^name$/i), 'Concert');
    await user.type(screen.getByLabelText(/venue/i), 'Arena');
    await user.selectOptions(screen.getByLabelText(/category/i), 'Music');
    await user.type(screen.getByLabelText(/date.*time/i), '2099-06-01T20:00');
    await user.type(screen.getByLabelText(/price/i), '25');
    await user.type(screen.getByLabelText(/seats/i), '100');
    await user.click(screen.getByRole('button', { name: /create event/i }));

    expect(await screen.findByText('Concert')).toBeInTheDocument();
  });

  it('loads further pages of events with "Load more"', async () => {
    vi.mocked(eventsApi.listEvents)
      .mockResolvedValueOnce({ events: [soleEvent], page: 1, limit: 1, total: 2 })
      .mockResolvedValueOnce({ events: [{ ...soleEvent, id: '2', name: 'Second Show' }], page: 2, limit: 1, total: 2 });
    const user = userEvent.setup();

    render(<AdminEvents />);
    await screen.findByText('Concert');
    await user.click(screen.getByRole('button', { name: /load more/i }));

    expect(await screen.findByText('Second Show')).toBeInTheDocument();
    expect(eventsApi.listEvents).toHaveBeenLastCalledWith({ page: 2 });
  });
});

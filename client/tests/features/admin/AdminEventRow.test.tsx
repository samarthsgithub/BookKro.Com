import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminEventRow from '../../../src/features/admin/AdminEventRow';
import * as eventsApi from '../../../src/features/events/events.api';
import type { Event } from '../../../src/features/events/events.api';

vi.mock('../../../src/features/events/events.api');

const baseEvent: Event = {
  id: '1',
  eventCode: 'EVT1',
  name: 'Concert',
  venue: 'Arena',
  category: 'Music',
  dateTime: '2026-06-01T20:00:00.000Z',
  priceCents: 2500,
  seatsAvailable: 100,
};

describe('AdminEventRow', () => {
  it('deletes the event and calls onDeleted', async () => {
    vi.mocked(eventsApi.deleteEvent).mockResolvedValue(undefined);
    const onDeleted = vi.fn();
    const user = userEvent.setup();
    render(<AdminEventRow event={baseEvent} onDeleted={onDeleted} />);

    await user.click(screen.getByRole('button', { name: /delete/i }));

    expect(eventsApi.deleteEvent).toHaveBeenCalledWith('1');
    expect(onDeleted).toHaveBeenCalledWith('1');
  });

  it('shows the server error message when deleting fails', async () => {
    vi.mocked(eventsApi.deleteEvent).mockRejectedValue({
      response: { data: { error: { code: 'INTERNAL_ERROR', message: 'Something went wrong on our end.' } } },
    });
    const onDeleted = vi.fn();
    const user = userEvent.setup();
    render(<AdminEventRow event={baseEvent} onDeleted={onDeleted} />);

    await user.click(screen.getByRole('button', { name: /delete/i }));

    expect(await screen.findByText(/something went wrong on our end/i)).toBeInTheDocument();
    expect(onDeleted).not.toHaveBeenCalled();
  });

  it('adds seats and updates the seats available in place', async () => {
    vi.mocked(eventsApi.addSeats).mockResolvedValue({ ...baseEvent, seatsAvailable: 120 });
    const onDeleted = vi.fn();
    const user = userEvent.setup();
    render(<AdminEventRow event={baseEvent} onDeleted={onDeleted} />);

    await user.type(screen.getByLabelText(/add seats/i), '20');
    await user.click(screen.getByRole('button', { name: /add seats/i }));

    expect(eventsApi.addSeats).toHaveBeenCalledWith('1', 20);
    expect(await screen.findByText(/120/)).toBeInTheDocument();
  });
});

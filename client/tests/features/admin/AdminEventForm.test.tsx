import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminEventForm from '../../../src/features/admin/AdminEventForm';
import * as eventsApi from '../../../src/features/events/events.api';

vi.mock('../../../src/features/events/events.api');

describe('AdminEventForm', () => {
  it('submits the entered fields to createEvent and shows a success message', async () => {
    const created = {
      id: '1',
      eventCode: 'EVT1',
      name: 'Concert',
      venue: 'Arena',
      category: 'Music',
      dateTime: '2026-06-01T20:00:00.000Z',
      priceCents: 2500,
      seatsAvailable: 100,
    };
    vi.mocked(eventsApi.createEvent).mockResolvedValue(created);
    const user = userEvent.setup();

    render(<AdminEventForm />);
    await user.type(screen.getByLabelText(/event code/i), 'EVT1');
    await user.type(screen.getByLabelText(/^name$/i), 'Concert');
    await user.type(screen.getByLabelText(/venue/i), 'Arena');
    await user.type(screen.getByLabelText(/category/i), 'Music');
    await user.type(screen.getByLabelText(/date.*time/i), '2026-06-01T20:00');
    await user.type(screen.getByLabelText(/price/i), '2500');
    await user.type(screen.getByLabelText(/seats/i), '100');
    await user.click(screen.getByRole('button', { name: /create event/i }));

    expect(eventsApi.createEvent).toHaveBeenCalledWith({
      eventCode: 'EVT1',
      name: 'Concert',
      venue: 'Arena',
      category: 'Music',
      dateTime: '2026-06-01T20:00',
      priceCents: 2500,
      seats: 100,
    });
    expect(await screen.findByText(/event created/i)).toBeInTheDocument();
  });
});

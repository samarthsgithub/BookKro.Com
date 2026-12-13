import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminEventForm from '../../../src/features/admin/AdminEventForm';
import * as eventsApi from '../../../src/features/events/events.api';

vi.mock('../../../src/features/events/events.api');

describe('AdminEventForm', () => {
  it('submits the entered fields to createEvent, sending the local date and time as UTC ISO', async () => {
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
      // 20:00 in the admin's zone (Asia/Kolkata, UTC+5:30 in tests) is 14:30 UTC.
      dateTime: '2026-06-01T14:30:00.000Z',
      priceCents: 2500,
      seats: 100,
    });
    expect(await screen.findByText(/event created/i)).toBeInTheDocument();
  });

  it('pre-fills from an existing event, showing its time in local time, and submits changes to updateEvent', async () => {
    const existing = {
      id: '1',
      eventCode: 'EVT1',
      name: 'Concert',
      venue: 'Arena',
      category: 'Music',
      dateTime: '2026-06-01T14:30:00.000Z',
      priceCents: 2500,
      seatsAvailable: 100,
    };
    const updated = { ...existing, name: 'Concert (updated)' };
    vi.mocked(eventsApi.updateEvent).mockResolvedValue(updated);
    const user = userEvent.setup();

    render(<AdminEventForm event={existing} />);

    expect(screen.getByLabelText(/^name$/i)).toHaveValue('Concert');
    expect(screen.getByLabelText(/date.*time/i)).toHaveValue('2026-06-01T20:00');
    expect(screen.queryByLabelText(/seats/i)).not.toBeInTheDocument();
    await user.clear(screen.getByLabelText(/^name$/i));
    await user.type(screen.getByLabelText(/^name$/i), 'Concert (updated)');
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    expect(eventsApi.updateEvent).toHaveBeenCalledWith('1', {
      eventCode: 'EVT1',
      name: 'Concert (updated)',
      venue: 'Arena',
      category: 'Music',
      dateTime: '2026-06-01T14:30:00.000Z',
      priceCents: 2500,
    });
    expect(await screen.findByText(/event updated/i)).toBeInTheDocument();
  });
});

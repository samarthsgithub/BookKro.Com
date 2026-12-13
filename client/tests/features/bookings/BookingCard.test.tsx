import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BookingCard from '../../../src/features/bookings/BookingCard';
import * as bookingsApi from '../../../src/features/bookings/bookings.api';
import type { Booking } from '../../../src/features/bookings/bookings.api';

vi.mock('../../../src/features/bookings/bookings.api');

const baseBooking: Booking = {
  id: 'b1',
  eventId: 'e1',
  ticketCount: 2,
  totalPriceCents: 5000,
  status: 'CONFIRMED',
  createdAt: '2026-01-01T00:00:00.000Z',
  event: {
    id: 'e1',
    eventCode: 'JAZZ01',
    name: 'Jazz Night',
    venue: 'Blue Note',
    category: 'Music',
    dateTime: '2099-06-01T14:30:00.000Z',
  },
};

const pastBooking: Booking = { ...baseBooking, event: { ...baseBooking.event, dateTime: '2020-01-01T14:30:00.000Z' } };

async function confirmCancel(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: /cancel booking/i }));
  await user.click(screen.getByRole('button', { name: /yes, cancel/i }));
}

describe('BookingCard', () => {
  it('shows what was booked: event, venue, ticket count, total and status', () => {
    render(<BookingCard booking={baseBooking} />);

    expect(screen.getByRole('heading', { name: 'Jazz Night' })).toBeInTheDocument();
    expect(screen.getByText('Blue Note')).toBeInTheDocument();
    expect(screen.getByText(/2 tickets/i)).toBeInTheDocument();
    expect(screen.getByText('$50.00')).toBeInTheDocument();
    expect(screen.getByText(/confirmed/i)).toBeInTheDocument();
  });

  it('renders an enabled Cancel button for a confirmed upcoming booking', () => {
    render(<BookingCard booking={baseBooking} />);

    expect(screen.getByRole('button', { name: /cancel booking/i })).toBeEnabled();
  });

  it('does not offer Cancel for an already-cancelled booking', () => {
    render(<BookingCard booking={{ ...baseBooking, status: 'CANCELLED' }} />);

    expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument();
    expect(screen.getByText(/cancelled/i)).toBeInTheDocument();
  });

  it('disables Cancel with a visible reason once the event has started', () => {
    render(<BookingCard booking={pastBooking} />);

    expect(screen.getByRole('button', { name: /cancel booking/i })).toBeDisabled();
    expect(screen.getByText(/this event has already started/i)).toBeInTheDocument();
  });

  it('asks for confirmation before cancelling, and can be backed out of', async () => {
    const user = userEvent.setup();
    render(<BookingCard booking={baseBooking} />);

    await user.click(screen.getByRole('button', { name: /cancel booking/i }));

    expect(screen.getByText(/cancel 2 tickets for jazz night\?/i)).toBeInTheDocument();
    expect(bookingsApi.cancelBooking).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: /keep booking/i }));

    expect(screen.queryByText(/cancel 2 tickets/i)).not.toBeInTheDocument();
    expect(bookingsApi.cancelBooking).not.toHaveBeenCalled();
  });

  it('cancels the booking after confirmation and updates the status in place', async () => {
    vi.mocked(bookingsApi.cancelBooking).mockResolvedValue({ ...baseBooking, status: 'CANCELLED' });
    const user = userEvent.setup();
    render(<BookingCard booking={baseBooking} />);

    await confirmCancel(user);

    expect(bookingsApi.cancelBooking).toHaveBeenCalledWith('b1');
    expect(await screen.findByText(/cancelled/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument();
  });

  it('shows the server error message when cancelling fails', async () => {
    vi.mocked(bookingsApi.cancelBooking).mockRejectedValue({
      response: { data: { error: { code: 'EVENT_ALREADY_STARTED', message: 'This event has already started.' } } },
    });
    const user = userEvent.setup();
    render(<BookingCard booking={baseBooking} />);

    await confirmCancel(user);

    expect(await screen.findByText(/this event has already started/i)).toBeInTheDocument();
  });

  it('disables the confirm button and shows a loading state while cancelling', async () => {
    let resolveCancel!: (value: Booking) => void;
    vi.mocked(bookingsApi.cancelBooking).mockImplementation(
      () => new Promise((resolve) => { resolveCancel = resolve; }),
    );
    const user = userEvent.setup();
    render(<BookingCard booking={baseBooking} />);

    await confirmCancel(user);

    expect(screen.getByRole('button', { name: /cancelling/i })).toBeDisabled();

    resolveCancel({ ...baseBooking, status: 'CANCELLED' });
    expect(await screen.findByText(/cancelled/i)).toBeInTheDocument();
  });

  it('still renders the booking when the API returns it without event details (e.g. an older backend)', () => {
    const bare = { ...baseBooking, event: undefined } as unknown as Booking;

    render(<BookingCard booking={bare} />);

    expect(screen.getByRole('heading', { name: /event details unavailable/i })).toBeInTheDocument();
    expect(screen.getByText('$50.00')).toBeInTheDocument();
  });
});

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EventCard from '../../../src/features/events/EventCard';
import * as eventsApi from '../../../src/features/events/events.api';
import type { Event } from '../../../src/features/events/events.api';

vi.mock('../../../src/features/events/events.api');

const baseEvent: Event = {
  id: '1',
  eventCode: 'EVT1',
  name: 'Concert',
  venue: 'Arena',
  category: 'Music',
  dateTime: '2099-06-15T20:00:00.000Z',
  priceCents: 2500,
  seatsAvailable: 100,
};

describe('EventCard', () => {
  it('renders a ticket-count input and a Book button', () => {
    render(<EventCard event={baseEvent} />);

    expect(screen.getByLabelText(/ticket/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /book/i })).toBeInTheDocument();
  });

  it('disables the Book button and shows a reason when the event is sold out', () => {
    render(<EventCard event={{ ...baseEvent, seatsAvailable: 0 }} />);

    expect(screen.getByRole('button', { name: /book/i })).toBeDisabled();
    expect(screen.getByText(/sold out/i)).toBeInTheDocument();
  });

  it('disables the Book button and shows a reason when the event has already started', () => {
    render(<EventCard event={{ ...baseEvent, dateTime: '2000-01-01T00:00:00.000Z' }} />);

    expect(screen.getByRole('button', { name: /book/i })).toBeDisabled();
    expect(screen.getByText(/already started/i)).toBeInTheDocument();
  });

  it('books the entered ticket count and shows a success message', async () => {
    vi.mocked(eventsApi.bookEvent).mockResolvedValue({
      id: 'b1',
      ticketCount: 2,
      totalPriceCents: 5000,
      status: 'CONFIRMED',
    });
    const user = userEvent.setup();
    render(<EventCard event={baseEvent} />);

    await user.clear(screen.getByLabelText(/ticket/i));
    await user.type(screen.getByLabelText(/ticket/i), '2');
    await user.click(screen.getByRole('button', { name: /book/i }));

    expect(eventsApi.bookEvent).toHaveBeenCalledWith('1', 2);
    expect(await screen.findByText(/booked/i)).toBeInTheDocument();
  });

  it('shows the server error message when booking fails', async () => {
    vi.mocked(eventsApi.bookEvent).mockRejectedValue({
      response: { data: { error: { code: 'INSUFFICIENT_SEATS', message: 'Not enough seats available.' } } },
    });
    const user = userEvent.setup();
    render(<EventCard event={baseEvent} />);

    await user.click(screen.getByRole('button', { name: /book/i }));

    expect(await screen.findByText(/not enough seats available/i)).toBeInTheDocument();
  });

  it('disables the Book button and shows a loading state while booking', async () => {
    let resolveBook!: (value: eventsApi.Booking) => void;
    vi.mocked(eventsApi.bookEvent).mockImplementation(
      () => new Promise((resolve) => { resolveBook = resolve; }),
    );
    const user = userEvent.setup();
    render(<EventCard event={baseEvent} />);

    await user.click(screen.getByRole('button', { name: /book/i }));

    expect(screen.getByRole('button', { name: /booking/i })).toBeDisabled();

    resolveBook({ id: 'b1', ticketCount: 1, totalPriceCents: 2500, status: 'CONFIRMED' });
    expect(await screen.findByText(/booked/i)).toBeInTheDocument();
  });
});

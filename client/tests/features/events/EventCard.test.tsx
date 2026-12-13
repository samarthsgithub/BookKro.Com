import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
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

function renderCard(event: Event) {
  return render(<EventCard event={event} />, { wrapper: MemoryRouter });
}

describe('EventCard', () => {
  it('renders a ticket-count input and a Book button', () => {
    renderCard(baseEvent);

    expect(screen.getByLabelText(/ticket/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /book/i })).toBeInTheDocument();
  });

  it('disables the Book button and shows a reason when the event is sold out', () => {
    renderCard({ ...baseEvent, seatsAvailable: 0 });

    expect(screen.getByRole('button', { name: /book/i })).toBeDisabled();
    expect(screen.getByText(/sold out/i)).toBeInTheDocument();
  });

  it('disables the Book button and shows a reason when the event has already started', () => {
    renderCard({ ...baseEvent, dateTime: '2000-01-01T00:00:00.000Z' });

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
    renderCard(baseEvent);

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
    renderCard(baseEvent);

    await user.click(screen.getByRole('button', { name: /book/i }));

    expect(await screen.findByText(/not enough seats available/i)).toBeInTheDocument();
  });

  it('disables the Book button and shows a loading state while booking', async () => {
    let resolveBook!: (value: eventsApi.Booking) => void;
    vi.mocked(eventsApi.bookEvent).mockImplementation(
      () => new Promise((resolve) => { resolveBook = resolve; }),
    );
    const user = userEvent.setup();
    renderCard(baseEvent);

    await user.click(screen.getByRole('button', { name: /book/i }));

    expect(screen.getByRole('button', { name: /booking/i })).toBeDisabled();

    resolveBook({ id: 'b1', ticketCount: 1, totalPriceCents: 2500, status: 'CONFIRMED' });
    expect(await screen.findByText(/booked/i)).toBeInTheDocument();
  });

  it('shows the total price for the chosen number of tickets', async () => {
    const user = userEvent.setup();
    renderCard(baseEvent);

    expect(screen.getByText('Total $25.00')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /increase quantity/i }));

    expect(screen.getByLabelText(/ticket/i)).toHaveValue(2);
    expect(screen.getByText('Total $50.00')).toBeInTheDocument();
  });

  it('does not let the ticket count go above the seats available or below 1', async () => {
    const user = userEvent.setup();
    renderCard({ ...baseEvent, seatsAvailable: 2 });

    expect(screen.getByRole('button', { name: /decrease quantity/i })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: /increase quantity/i }));

    expect(screen.getByLabelText(/ticket/i)).toHaveValue(2);
    expect(screen.getByRole('button', { name: /increase quantity/i })).toBeDisabled();
  });

  it('warns when only a few seats are left', () => {
    renderCard({ ...baseEvent, seatsAvailable: 3 });

    expect(screen.getByText(/only 3 seats left/i)).toBeInTheDocument();
  });

  it('after booking, updates the seats left and links to My Bookings', async () => {
    vi.mocked(eventsApi.bookEvent).mockResolvedValue({ id: 'b1', ticketCount: 2, totalPriceCents: 5000, status: 'CONFIRMED' });
    const user = userEvent.setup();
    renderCard({ ...baseEvent, seatsAvailable: 5 });

    await user.click(screen.getByRole('button', { name: /increase quantity/i }));
    await user.click(screen.getByRole('button', { name: /book/i }));

    expect(await screen.findByText(/booked 2 tickets/i)).toBeInTheDocument();
    expect(screen.getByText(/only 3 seats left/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /view my bookings/i })).toHaveAttribute('href', '/my-bookings');
  });
});

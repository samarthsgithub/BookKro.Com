import { render, screen } from '@testing-library/react';
import EventCard from '../../../src/features/events/EventCard';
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
});

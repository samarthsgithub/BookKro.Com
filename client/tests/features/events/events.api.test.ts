import { httpClient } from '../../../src/lib/httpClient';
import {
  addSeats,
  bookEvent,
  createEvent,
  deleteEvent,
  listEvents,
  searchEvents,
  updateEvent,
} from '../../../src/features/events/events.api';

vi.mock('../../../src/lib/httpClient');

describe('listEvents', () => {
  it('fetches events from GET /events and returns the response body', async () => {
    const body = {
      events: [
        {
          id: '1',
          eventCode: 'EVT1',
          name: 'Concert',
          venue: 'Arena',
          category: 'Music',
          dateTime: '2026-01-01T20:00:00.000Z',
          priceCents: 2500,
          seatsAvailable: 100,
        },
      ],
      page: 1,
      limit: 10,
      total: 1,
    };
    vi.mocked(httpClient.get).mockResolvedValue({ data: body });

    const result = await listEvents();

    expect(httpClient.get).toHaveBeenCalledWith('/events');
    expect(result).toEqual(body);
  });
});

describe('searchEvents', () => {
  it('requests a later page of GET /events when a page is given', async () => {
    const body = { events: [], page: 2, limit: 10, total: 12 };
    vi.mocked(httpClient.get).mockResolvedValue({ data: body });

    const result = await listEvents({ page: 2 });

    expect(httpClient.get).toHaveBeenCalledWith('/events', { params: { page: 2 } });
    expect(result).toEqual(body);
  });

  it('fetches events from GET /events/search with only the non-empty filters as query params', async () => {
    const body = { events: [], page: 1, limit: 10, total: 0 };
    vi.mocked(httpClient.get).mockResolvedValue({ data: body });

    const result = await searchEvents({ name: 'Concert', category: '', dateFrom: '', dateTo: '' });

    expect(httpClient.get).toHaveBeenCalledWith('/events/search', { params: { name: 'Concert' } });
    expect(result).toEqual(body);
  });
});

describe('createEvent', () => {
  it('posts the new event to POST /events and returns the created event', async () => {
    const input = {
      eventCode: 'EVT2',
      name: 'Festival',
      venue: 'Park',
      category: 'Music',
      dateTime: '2026-02-01T20:00:00.000Z',
      priceCents: 3000,
      seats: 50,
    };
    const created = { id: '2', ...input, seatsAvailable: 50 };
    vi.mocked(httpClient.post).mockResolvedValue({ data: created });

    const result = await createEvent(input);

    expect(httpClient.post).toHaveBeenCalledWith('/events', input);
    expect(result).toEqual(created);
  });
});

describe('updateEvent', () => {
  it('puts the changes to PUT /events/:id and returns the updated event', async () => {
    const input = {
      eventCode: 'EVT2',
      name: 'Festival (updated)',
      venue: 'Park',
      category: 'Music',
      dateTime: '2026-02-01T20:00:00.000Z',
      priceCents: 3500,
    };
    const updated = { id: '2', ...input, seatsAvailable: 50 };
    vi.mocked(httpClient.put).mockResolvedValue({ data: updated });

    const result = await updateEvent('2', input);

    expect(httpClient.put).toHaveBeenCalledWith('/events/2', input);
    expect(result).toEqual(updated);
  });
});

describe('deleteEvent', () => {
  it('sends DELETE /events/:id', async () => {
    vi.mocked(httpClient.delete).mockResolvedValue({ data: { message: 'Event deleted.' } });

    await deleteEvent('2');

    expect(httpClient.delete).toHaveBeenCalledWith('/events/2');
  });
});

describe('addSeats', () => {
  it('posts the seat count to /events/:id/add-seats and returns the updated event', async () => {
    const updated = {
      id: '2',
      eventCode: 'EVT2',
      name: 'Festival',
      venue: 'Park',
      category: 'Music',
      dateTime: '2026-02-01T20:00:00.000Z',
      priceCents: 3000,
      seatsAvailable: 70,
    };
    vi.mocked(httpClient.post).mockResolvedValue({ data: updated });

    const result = await addSeats('2', 20);

    expect(httpClient.post).toHaveBeenCalledWith('/events/2/add-seats', { seats: 20 });
    expect(result).toEqual(updated);
  });
});

describe('bookEvent', () => {
  it('posts the ticket count to /events/:id/book and returns the booking', async () => {
    const booking = { id: 'b1', ticketCount: 2, totalPriceCents: 5000, status: 'CONFIRMED' };
    vi.mocked(httpClient.post).mockResolvedValue({ data: booking });

    const result = await bookEvent('1', 2);

    expect(httpClient.post).toHaveBeenCalledWith('/events/1/book', { ticketCount: 2 });
    expect(result).toEqual(booking);
  });
});

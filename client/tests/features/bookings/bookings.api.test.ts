import { httpClient } from '../../../src/lib/httpClient';
import { cancelBooking, listMyBookings } from '../../../src/features/bookings/bookings.api';

vi.mock('../../../src/lib/httpClient');

describe('listMyBookings', () => {
  it('fetches bookings from GET /bookings/me and returns the response body', async () => {
    const body = {
      bookings: [
        { id: 'b1', eventId: 'e1', ticketCount: 2, totalPriceCents: 5000, status: 'CONFIRMED', createdAt: '2026-01-01T00:00:00.000Z' },
      ],
    };
    vi.mocked(httpClient.get).mockResolvedValue({ data: body });

    const result = await listMyBookings();

    expect(httpClient.get).toHaveBeenCalledWith('/bookings/me');
    expect(result).toEqual(body);
  });
});

describe('cancelBooking', () => {
  it('posts to /bookings/:id/cancel and returns the updated booking', async () => {
    const booking = {
      id: 'b1',
      eventId: 'e1',
      ticketCount: 2,
      totalPriceCents: 5000,
      status: 'CANCELLED',
      createdAt: '2026-01-01T00:00:00.000Z',
    };
    vi.mocked(httpClient.post).mockResolvedValue({ data: booking });

    const result = await cancelBooking('b1');

    expect(httpClient.post).toHaveBeenCalledWith('/bookings/b1/cancel');
    expect(result).toEqual(booking);
  });
});

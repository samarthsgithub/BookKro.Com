import { httpClient } from '../../../src/lib/httpClient';
import { listEvents } from '../../../src/features/events/events.api';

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

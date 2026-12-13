import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import EventList from '../../../src/features/events/EventList';
import * as eventsApi from '../../../src/features/events/events.api';

vi.mock('../../../src/features/events/events.api');

describe('EventList', () => {
  it('shows a loading state while events are being fetched', () => {
    vi.mocked(eventsApi.listEvents).mockImplementation(() => new Promise(() => {}));

    render(<EventList />, { wrapper: MemoryRouter });

    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('renders each event once loaded', async () => {
    vi.mocked(eventsApi.listEvents).mockResolvedValue({
      events: [
        {
          id: '1',
          eventCode: 'EVT1',
          name: 'Concert',
          venue: 'Arena',
          category: 'Music',
          dateTime: '2026-06-15T20:00:00.000Z',
          priceCents: 2500,
          seatsAvailable: 100,
        },
      ],
      page: 1,
      limit: 10,
      total: 1,
    });

    render(<EventList />, { wrapper: MemoryRouter });

    expect(await screen.findByText('Concert')).toBeInTheDocument();
    expect(screen.getByText('Arena')).toBeInTheDocument();
    expect(screen.getByText('$25.00')).toBeInTheDocument();
  });

  it('shows an empty state when there are no upcoming events', async () => {
    vi.mocked(eventsApi.listEvents).mockResolvedValue({ events: [], page: 1, limit: 10, total: 0 });

    render(<EventList />, { wrapper: MemoryRouter });

    expect(await screen.findByText(/no upcoming events/i)).toBeInTheDocument();
  });

  it('shows the server error message when the request fails', async () => {
    vi.mocked(eventsApi.listEvents).mockRejectedValue({
      response: { data: { error: { code: 'INTERNAL_ERROR', message: 'Something went wrong on our end.' } } },
    });

    render(<EventList />, { wrapper: MemoryRouter });

    expect(await screen.findByText(/something went wrong on our end/i)).toBeInTheDocument();
  });

  it('renders a filter form with labelled inputs and a search button', async () => {
    vi.mocked(eventsApi.listEvents).mockResolvedValue({ events: [], page: 1, limit: 10, total: 0 });

    render(<EventList />, { wrapper: MemoryRouter });

    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(screen.getByRole('group', { name: /category/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/venue/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/min price/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/max price/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/from/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/to/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /search/i })).toBeInTheDocument();
  });

  it('calls searchEvents with the entered filters and shows the results', async () => {
    vi.mocked(eventsApi.listEvents).mockResolvedValue({ events: [], page: 1, limit: 10, total: 0 });
    vi.mocked(eventsApi.searchEvents).mockResolvedValue({
      events: [
        {
          id: '2',
          eventCode: 'EVT2',
          name: 'Jazz Night',
          venue: 'Club',
          category: 'Music',
          dateTime: '2026-07-01T20:00:00.000Z',
          priceCents: 1500,
          seatsAvailable: 50,
        },
      ],
      page: 1,
      limit: 10,
      total: 1,
    });
    const user = userEvent.setup();
    render(<EventList />, { wrapper: MemoryRouter });
    await screen.findByText(/no upcoming events/i);

    await user.type(screen.getByLabelText(/name/i), 'Jazz');
    await user.click(screen.getByRole('button', { name: /search/i }));

    expect(eventsApi.searchEvents).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Jazz', category: undefined, dateFrom: undefined, dateTo: undefined }),
    );
    expect(await screen.findByText('Jazz Night')).toBeInTheDocument();
  });

  it('sends the From/To dates as UTC ISO covering the whole of both local days', async () => {
    vi.mocked(eventsApi.listEvents).mockResolvedValue({ events: [], page: 1, limit: 10, total: 0 });
    vi.mocked(eventsApi.searchEvents).mockResolvedValue({ events: [], page: 1, limit: 10, total: 0 });
    const user = userEvent.setup();
    render(<EventList />, { wrapper: MemoryRouter });
    await screen.findByText(/no upcoming events/i);

    await user.type(screen.getByLabelText(/^from$/i), '2026-06-01');
    await user.type(screen.getByLabelText(/^to$/i), '2026-06-02');
    await user.click(screen.getByRole('button', { name: /search/i }));

    // Tests run in Asia/Kolkata (UTC+5:30): local midnight on 1 June is 18:30 UTC on 31 May.
    expect(eventsApi.searchEvents).toHaveBeenCalledWith(
      expect.objectContaining({
        dateFrom: '2026-05-31T18:30:00.000Z',
        dateTo: '2026-06-02T18:29:59.999Z',
      }),
    );
  });

  it('calls listEvents (not searchEvents) when the form is submitted with every filter blank', async () => {
    vi.mocked(eventsApi.listEvents).mockResolvedValue({ events: [], page: 1, limit: 10, total: 0 });
    const user = userEvent.setup();
    render(<EventList />, { wrapper: MemoryRouter });
    await screen.findByText(/no upcoming events/i);

    await user.click(screen.getByRole('button', { name: /search/i }));

    expect(eventsApi.searchEvents).not.toHaveBeenCalled();
    expect(eventsApi.listEvents).toHaveBeenCalledTimes(2);
  });

  it('clears the filters and shows the unfiltered list when Clear is clicked', async () => {
    vi.mocked(eventsApi.listEvents).mockResolvedValue({ events: [], page: 1, limit: 10, total: 0 });
    vi.mocked(eventsApi.searchEvents).mockResolvedValue({
      events: [
        {
          id: '2',
          eventCode: 'EVT2',
          name: 'Jazz Night',
          venue: 'Club',
          category: 'Music',
          dateTime: '2026-07-01T20:00:00.000Z',
          priceCents: 1500,
          seatsAvailable: 50,
        },
      ],
      page: 1,
      limit: 10,
      total: 1,
    });
    const user = userEvent.setup();
    render(<EventList />, { wrapper: MemoryRouter });
    await screen.findByText(/no upcoming events/i);
    await user.type(screen.getByLabelText(/name/i), 'Jazz');
    await user.click(screen.getByRole('button', { name: /search/i }));
    await screen.findByText('Jazz Night');

    await user.click(screen.getByRole('button', { name: /clear/i }));

    expect(screen.getByLabelText(/name/i)).toHaveValue('');
    expect(await screen.findByText(/no upcoming events/i)).toBeInTheDocument();
    expect(eventsApi.listEvents).toHaveBeenCalledTimes(2);
  });

  it('searches by the ?name= query param on load and pre-fills the name filter', async () => {
    vi.mocked(eventsApi.searchEvents).mockResolvedValue({ events: [], page: 1, limit: 10, total: 0 });

    render(
      <MemoryRouter initialEntries={['/events?name=Jazz']}>
        <EventList />
      </MemoryRouter>,
    );

    expect(await screen.findByText(/no upcoming events/i)).toBeInTheDocument();
    expect(eventsApi.searchEvents).toHaveBeenCalledWith(expect.objectContaining({ name: 'Jazz' }));
    expect(eventsApi.listEvents).not.toHaveBeenCalled();
    expect(screen.getByLabelText(/name/i)).toHaveValue('Jazz');
  });

  it('clicking a category chip searches by that category and marks the chip pressed', async () => {
    vi.mocked(eventsApi.listEvents).mockResolvedValue({ events: [], page: 1, limit: 10, total: 0 });
    vi.mocked(eventsApi.searchEvents).mockResolvedValue({ events: [], page: 1, limit: 10, total: 0 });
    const user = userEvent.setup();
    render(<EventList />, { wrapper: MemoryRouter });
    await screen.findByText(/no upcoming events/i);

    await user.click(screen.getByRole('button', { name: 'Music' }));

    expect(eventsApi.searchEvents).toHaveBeenCalledWith(expect.objectContaining({ category: 'Music' }));
    expect(screen.getByRole('button', { name: 'Music' })).toHaveAttribute('aria-pressed', 'true');
  });

  const noEvents = { events: [], page: 1, limit: 10, total: 0 };
  const makeEvent = (id: string, name: string): eventsApi.Event => ({
    id,
    eventCode: `EVT-${id}`,
    name,
    venue: 'Arena',
    category: 'Music',
    dateTime: '2099-06-15T20:00:00.000Z',
    priceCents: 2500,
    seatsAvailable: 100,
  });

  function LocationProbe() {
    const location = useLocation();
    return <p>at: {location.pathname + location.search}</p>;
  }

  it('filters by venue and by price range entered in dollars (sent in cents)', async () => {
    vi.mocked(eventsApi.listEvents).mockResolvedValue(noEvents);
    vi.mocked(eventsApi.searchEvents).mockResolvedValue(noEvents);
    const user = userEvent.setup();
    render(<EventList />, { wrapper: MemoryRouter });
    await screen.findByText(/no upcoming events/i);

    await user.type(screen.getByLabelText(/venue/i), 'Arena');
    await user.type(screen.getByLabelText(/min price/i), '10');
    await user.type(screen.getByLabelText(/max price/i), '49.99');
    await user.click(screen.getByRole('button', { name: /search/i }));

    expect(eventsApi.searchEvents).toHaveBeenCalledWith(
      expect.objectContaining({ venue: 'Arena', priceMin: 1000, priceMax: 4999 }),
    );
  });

  it('keeps the applied filters in the URL so results survive a reload and can be shared', async () => {
    vi.mocked(eventsApi.listEvents).mockResolvedValue(noEvents);
    vi.mocked(eventsApi.searchEvents).mockResolvedValue(noEvents);
    const user = userEvent.setup();
    render(
      <>
        <EventList />
        <LocationProbe />
      </>,
      { wrapper: ({ children }) => <MemoryRouter initialEntries={['/events']}>{children}</MemoryRouter> },
    );
    await screen.findByText(/no upcoming events/i);

    await user.type(screen.getByLabelText(/name/i), 'Jazz');
    await user.type(screen.getByLabelText(/venue/i), 'Arena');
    await user.click(screen.getByRole('button', { name: /search/i }));

    expect(await screen.findByText('at: /events?name=Jazz&venue=Arena')).toBeInTheDocument();
  });

  it('explains an impossible date or price range instead of searching', async () => {
    vi.mocked(eventsApi.listEvents).mockResolvedValue(noEvents);
    const user = userEvent.setup();
    render(<EventList />, { wrapper: MemoryRouter });
    await screen.findByText(/no upcoming events/i);

    await user.type(screen.getByLabelText(/^from$/i), '2026-06-05');
    await user.type(screen.getByLabelText(/^to$/i), '2026-06-01');
    await user.click(screen.getByRole('button', { name: /search/i }));

    expect(screen.getByText(/"from" date must be on or before the "to" date/i)).toBeInTheDocument();
    expect(eventsApi.searchEvents).not.toHaveBeenCalled();

    await user.clear(screen.getByLabelText(/^to$/i));
    await user.type(screen.getByLabelText(/min price/i), '50');
    await user.type(screen.getByLabelText(/max price/i), '10');
    await user.click(screen.getByRole('button', { name: /search/i }));

    expect(screen.getByText(/min price must not be more than max price/i)).toBeInTheDocument();
    expect(eventsApi.searchEvents).not.toHaveBeenCalled();
  });

  it('shows how many events matched', async () => {
    vi.mocked(eventsApi.listEvents).mockResolvedValue({ events: [makeEvent('1', 'Concert')], page: 1, limit: 10, total: 1 });
    render(<EventList />, { wrapper: MemoryRouter });

    expect(await screen.findByText('1 event')).toBeInTheDocument();
  });

  it('loads the next page with "Load more" until every event is shown', async () => {
    vi.mocked(eventsApi.listEvents)
      .mockResolvedValueOnce({ events: [makeEvent('1', 'First Show')], page: 1, limit: 1, total: 2 })
      .mockResolvedValueOnce({ events: [makeEvent('2', 'Second Show')], page: 2, limit: 1, total: 2 });
    const user = userEvent.setup();
    render(<EventList />, { wrapper: MemoryRouter });
    await screen.findByText('First Show');

    await user.click(screen.getByRole('button', { name: /load more/i }));

    expect(await screen.findByText('Second Show')).toBeInTheDocument();
    expect(screen.getByText('First Show')).toBeInTheDocument();
    expect(eventsApi.listEvents).toHaveBeenLastCalledWith({ page: 2 });
    expect(screen.queryByRole('button', { name: /load more/i })).not.toBeInTheDocument();
  });
});

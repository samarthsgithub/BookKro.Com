import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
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
    expect(screen.getByLabelText(/category/i)).toBeInTheDocument();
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

    expect(eventsApi.searchEvents).toHaveBeenCalledWith({ name: 'Jazz', category: '', dateFrom: '', dateTo: '' });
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
});

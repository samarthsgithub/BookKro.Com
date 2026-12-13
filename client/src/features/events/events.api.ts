import { httpClient } from '../../lib/httpClient';

export interface Event {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  priceCents: number;
  seatsAvailable: number;
}

export interface ListEventsResult {
  events: Event[];
  page: number;
  limit: number;
  total: number;
}

export async function listEvents(options: { page?: number } = {}): Promise<ListEventsResult> {
  const { data } = options.page
    ? await httpClient.get<ListEventsResult>('/events', { params: { page: options.page } })
    : await httpClient.get<ListEventsResult>('/events');
  return data;
}

export interface SearchEventsFilters {
  name?: string;
  venue?: string;
  category?: string;
  dateFrom?: string;
  dateTo?: string;
  priceMin?: number;
  priceMax?: number;
  page?: number;
}

export async function searchEvents(filters: SearchEventsFilters): Promise<ListEventsResult> {
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== undefined && value !== ''),
  );
  const { data } = await httpClient.get<ListEventsResult>('/events/search', { params });
  return data;
}

export interface CreateEventInput {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  priceCents: number;
  seats: number;
}

export async function createEvent(input: CreateEventInput): Promise<Event> {
  const { data } = await httpClient.post<Event>('/events', input);
  return data;
}

export interface UpdateEventInput {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  priceCents: number;
}

export async function updateEvent(id: string, input: UpdateEventInput): Promise<Event> {
  const { data } = await httpClient.put<Event>(`/events/${id}`, input);
  return data;
}

export async function deleteEvent(id: string): Promise<void> {
  await httpClient.delete(`/events/${id}`);
}

export async function addSeats(id: string, seats: number): Promise<Event> {
  const { data } = await httpClient.post<Event>(`/events/${id}/add-seats`, { seats });
  return data;
}

export interface Booking {
  id: string;
  ticketCount: number;
  totalPriceCents: number;
  status: string;
}

export async function bookEvent(eventId: string, ticketCount: number): Promise<Booking> {
  const { data } = await httpClient.post<Booking>(`/events/${eventId}/book`, { ticketCount });
  return data;
}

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

export async function listEvents(): Promise<ListEventsResult> {
  const { data } = await httpClient.get<ListEventsResult>('/events');
  return data;
}

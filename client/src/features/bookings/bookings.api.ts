import { httpClient } from '../../lib/httpClient';

export interface BookedEventSummary {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
}

export interface Booking {
  id: string;
  eventId: string;
  ticketCount: number;
  totalPriceCents: number;
  status: string;
  createdAt: string;
  event: BookedEventSummary;
}

export interface ListMyBookingsResult {
  bookings: Booking[];
}

export async function listMyBookings(): Promise<ListMyBookingsResult> {
  const { data } = await httpClient.get<ListMyBookingsResult>('/bookings/me');
  return data;
}

/** The cancel endpoint returns the bare booking row, without the event summary. */
export async function cancelBooking(id: string): Promise<Omit<Booking, 'event'>> {
  const { data } = await httpClient.post<Omit<Booking, 'event'>>(`/bookings/${id}/cancel`);
  return data;
}

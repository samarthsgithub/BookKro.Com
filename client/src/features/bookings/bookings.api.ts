import { httpClient } from '../../lib/httpClient';

export interface Booking {
  id: string;
  eventId: string;
  ticketCount: number;
  totalPriceCents: number;
  status: string;
  createdAt: string;
}

export interface ListMyBookingsResult {
  bookings: Booking[];
}

export async function listMyBookings(): Promise<ListMyBookingsResult> {
  const { data } = await httpClient.get<ListMyBookingsResult>('/bookings/me');
  return data;
}

export async function cancelBooking(id: string): Promise<Booking> {
  const { data } = await httpClient.post<Booking>(`/bookings/${id}/cancel`);
  return data;
}

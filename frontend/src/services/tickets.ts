import { api } from './api';
import type { Ticket, TicketPayload, TicketStatus } from '../types';

export const ticketService = {
  list: () => api.get<Ticket[]>('/api/tickets').then((r) => r.data),
  create: (p: TicketPayload) => api.post<Ticket>('/api/tickets', p).then((r) => r.data),
  updateStatus: (id: number, status: TicketStatus) =>
    api.put<Ticket>(`/api/tickets/${id}/status`, { status }).then((r) => r.data),
};

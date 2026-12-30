import { z } from 'zod';

export function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function validOffset(value: string): boolean {
  if (!/^[+-]\d{2}:\d{2}$/.test(value)) return false;
  const hours = Number(value.slice(1, 3));
  const minutes = Number(value.slice(4, 6));
  return hours <= 14 && minutes <= 59 && (hours < 14 || minutes === 0);
}

export function validTimestamp(value: string): boolean {
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/.exec(value);
  if (!match) return false;
  const [, date = '', hour = '', minute = '', second = '', zone = ''] = match;
  return validDate(date) && Number(hour) < 24 && Number(minute) < 60 && Number(second) < 60
    && (zone === 'Z' || validOffset(zone)) && Number.isFinite(Date.parse(value));
}

export const eventSchema = z.object({
  id: z.string().trim().min(1).max(200),
  timestamp: z.string().refine(validTimestamp, 'Invalid timestamp with explicit timezone'),
  type: z.string().trim().min(1).max(200),
  room: z.string().min(1).nullable(),
  guest: z.string().min(1).nullable(),
  description: z.string().min(1).max(50000),
  status: z.enum(['pending', 'resolved', 'unresolved']),
});

export const requestSchema = z.object({
  hotel: z.object({ id: z.string().trim().min(1), name: z.string().trim().min(1), timezone: z.string().refine(validOffset, 'Use a fixed UTC offset such as +08:00') }),
  morningDate: z.string().refine(validDate, 'Invalid calendar date'),
  events: z.array(eventSchema).max(10000),
  proseText: z.string().max(1000000),
}).superRefine((value, context) => {
  const seen = new Set<string>();
  value.events.forEach((event, index) => {
    if (seen.has(event.id)) context.addIssue({ code: 'custom', path: ['events', index, 'id'], message: 'Duplicate event ID' });
    seen.add(event.id);
  });
});

export type HandoverRequest = z.infer<typeof requestSchema>;
export type Event = z.infer<typeof eventSchema>;
export type State = 'still_open' | 'newly_resolved' | 'new_tonight' | 'resolved_earlier';
export type Priority = 'act' | 'pending' | 'fyi';
export interface Source {
  text: string;
  origin: 'event' | 'prose';
  context: string;
  timestamp?: string;
  room?: string | null;
  guest?: string | null;
}
export interface Item {
  text: string;
  priority: Priority;
  state: State;
  refs: string[];
  category: string;
  room: string | null;
  reviewRequired: boolean;
}
export interface Coverage {
  ref: string;
  disposition: 'recognized' | 'ambiguous' | 'unsupported' | 'excluded' | 'non_operational';
  reason: string;
}
export interface Handover {
  morningDate: string;
  items: Item[];
  sources: Record<string, Source>;
  warnings: string[];
  coverage: Coverage[];
}

import { validDate, validTimestamp } from './contracts.js';
import type { HandoverRequest } from './contracts.js';

export interface ProseChunk {
  text: string;
  context: string;
  morning: string | null;
  inferredYear: boolean;
  timestamp?: string;
  uncertainTime?: boolean;
}

const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

function headerDate(header: string, input: HandoverRequest): { morning: string | null; inferredYear: boolean } {
  // Prefer the explicitly labelled morning end of a shift, never the night date.
  const morningPart = /morning\s+(.+)/i.exec(header)?.[1];
  const end = morningPart ?? header;
  const iso = end.match(/\b\d{4}-\d{2}-\d{2}\b/g);
  if (iso?.length === 1 && iso[0] && validDate(iso[0])) {
    if (!morningPart && /\bnight\b/i.test(header)) {
      const nextMorning = new Date(Date.parse(`${iso[0]}T00:00:00Z`) + 86400000).toISOString().split('T')[0] ?? '';
      return { morning: nextMorning, inferredYear: false };
    }
    return { morning: iso[0], inferredYear: false };
  }
  if (!morningPart) return { morning: null, inferredYear: false };
  const named = /(?:\b(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\w*\s+)?(\d{1,2})\s+([A-Za-z]+)(?:\s+(\d{4}))?/i.exec(end);
  if (!named) return { morning: null, inferredYear: false };
  const month = months.indexOf((named[2] ?? '').slice(0, 3).toLowerCase()) + 1;
  const years = new Set(input.events.map(event => event.timestamp.slice(0, 4)));
  if (years.size === 0) years.add(input.morningDate.slice(0, 4));
  const year = named[3] ?? (years.size === 1 ? [...years][0] : undefined);
  if (!year || !month) return { morning: null, inferredYear: false };
  const date = `${year}-${String(month).padStart(2, '0')}-${(named[1] ?? '').padStart(2, '0')}`;
  if (!validDate(date)) return { morning: null, inferredYear: false };
  const weekday = /\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)/i.exec(end)?.[1];
  if (weekday && new Date(`${date}T00:00:00Z`).toUTCString().slice(0, 3).toLowerCase() !== weekday.toLowerCase()) {
    return { morning: null, inferredYear: false };
  }
  return { morning: date, inferredYear: !named[3] };
}

export function proseChunks(input: HandoverRequest): ProseChunk[] {
  const chunks: ProseChunk[] = [];
  let context = 'Undated prose';
  let dateContext = '';
  let dateLevel = 0;
  let date: { morning: string | null; inferredYear: boolean } = { morning: null, inferredYear: false };
  let paragraph: string[] = [];
  const flush = () => {
    const text = paragraph.join('\n');
    if (text.trim()) {
      let timestamp = /^\s*(?:[-*]\s*)?\[?(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2}))\]?\s/.exec(text)?.[1];
      const clock = /^\s*(?:[-*]\s*)?\[?(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(am|pm)?\]?(?=\s|[—–-])/iu.exec(text);
      const rawHour = Number(clock?.[1]);
      const meridian = clock?.[4]?.toLowerCase();
      const validClock = clock !== null && Number(clock[2]) < 60 && Number(clock[3] ?? '0') < 60
        && (meridian ? rawHour >= 1 && rawHour <= 12 : rawHour < 24);
      const hour = meridian ? rawHour % 12 + (meridian === 'pm' ? 12 : 0) : rawHour;
      if (!timestamp && clock && validClock && date.morning) {
        // In a night-to-morning header, 23:xx belongs to the preceding night.
        // Other clock times belong to the labelled morning, including late observations.
        const day = hour === 23
          ? new Date(Date.parse(`${date.morning}T00:00:00Z`) - 86400000).toISOString().slice(0, 10)
          : date.morning;
        timestamp = `${day}T${String(hour).padStart(2, '0')}:${clock[2]}:${clock[3] ?? '00'}${input.hotel.timezone}`;
      }
      // Split only at a sentence/clause boundary with a new explicit room subject.
      // Each resulting excerpt remains a verbatim contiguous substring.
      const excerpts = text.split(/(?<=[.!?;])\s+(?=room\s*\d{2,5}\b)/iu);
      for (const excerpt of excerpts) chunks.push({ text: excerpt, context, ...date, ...(clock && !validClock ? { uncertainTime: true } : {}), ...(timestamp && validTimestamp(timestamp) ? { timestamp } : {}) });
    }
    paragraph = [];
  };
  for (const line of input.proseText.split('\n')) {
    if (/^#{1,6}\s/.test(line)) {
      flush();
      const header = line.replace(/\r$/, '');
      const level = /^#+/.exec(header)?.[0].length ?? 0;
      const parsed = headerDate(header, input);
      if (parsed.morning) {
        date = parsed;
        dateContext = header;
        dateLevel = level;
        context = header;
      } else if (date.morning && level > dateLevel && !/\bmorning\b|\bnight\b|\d{4}-\d{2}-\d{2}/i.test(header)) {
        context = `${dateContext}\n${header}`;
      } else {
        context = header;
        date = parsed;
        dateContext = '';
        dateLevel = 0;
      }
    } else if (!line.trim() || /^\s*---+\s*$/.test(line)) {
      flush();
    } else {
      if (/^\s*(?:[-*]\s|\[?\d{1,2}:\d{2})/.test(line)) flush();
      paragraph.push(line);
    }
  }
  flush();
  return chunks;
}

import { requestSchema } from './contracts.js';
import type { Coverage, Event, Handover, HandoverRequest, Item, Source } from './contracts.js';
import { proseChunks } from './prose.js';
import { interpret, nonOperational } from './semantics.js';
import type { Meaning } from './semantics.js';

interface Evidence {
  ref: string;
  source: Source;
  meaning: Meaning;
  earliest: number;
  latest: number;
  current: boolean;
  uncertain: boolean;
}

interface Thread { records: Evidence[]; }

function previousDate(date: string): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) - 86400000).toISOString().split('T')[0] ?? '';
}

function issueKey(record: Evidence): string {
  const { category, entity } = record.meaning;
  if (record.uncertain || !record.meaning.recognized || record.meaning.injection) return record.ref;
  if (category === 'passport reporting') return category;
  if (category === 'water leak') {
    const location = /(?:near\s+(?:room\s*)?|room\s*)(\d{2,5})/i.exec(record.source.text)?.[1];
    return location ? `${category}:${location}` : record.ref;
  }
  if (!entity) return record.ref;
  // Routine completed events and recurrent complaints are independent occurrences.
  if (['arrival', 'noise complaint', 'keycard', 'parcel', 'deposit waiver'].includes(category)) return record.ref;
  return `${category}:${entity}`;
}

export function generateHandover(value: unknown): Handover {
  const input = requestSchema.parse(value);
  return reconcile(input);
}

function reconcile(input: HandoverRequest): Handover {
  const cutoff = Date.parse(`${input.morningDate}T07:00:00${input.hotel.timezone}`);
  const shiftStart = Date.parse(`${previousDate(input.morningDate)}T23:00:00${input.hotel.timezone}`);
  const warnings = new Set<string>();
  const yearContexts = new Set<string>();
  const sources: Record<string, Source> = {};
  const coverage: Coverage[] = [];
  const records: Evidence[] = [];

  const ingest = (ref: string, source: Source, earliest: number, latest: number, uncertain: boolean, event?: Event) => {
    sources[ref] = source;
    if (earliest > cutoff) {
      coverage.push({ ref, disposition: 'excluded', reason: 'After the requested 07:00 cutoff.' });
      return;
    }
    if (!event && nonOperational(source.text)) {
      coverage.push({ ref, disposition: 'non_operational', reason: 'Document context or greeting.' });
      return;
    }
    const meaning = interpret(source.text, event);
    if (uncertain) {
      meaning.closed = false;
      meaning.review.push('Temporal placement is unknown. This evidence cannot prove an in-window state transition.');
    }
    for (const reason of meaning.review) warnings.add(`[${ref}] ${reason}`);
    coverage.push({ ref, disposition: !meaning.recognized ? 'unsupported' : meaning.review.length ? 'ambiguous' : 'recognized', reason: meaning.review.join(' ') || 'Recognized evidence retained verbatim.' });
    records.push({ ref, source, meaning, earliest, latest, current: !uncertain && earliest >= shiftStart && latest <= cutoff, uncertain });
  };

  for (const event of input.events) {
    const time = Date.parse(event.timestamp);
    ingest(`event:${event.id}`, { text: event.description, origin: 'event', timestamp: event.timestamp, context: event.timestamp, room: event.room, guest: event.guest }, time, time, false, event);
  }
  proseChunks(input).forEach((chunk, index) => {
    const ref = `prose:${index + 1}`;
    const earliest = chunk.timestamp ? Date.parse(chunk.timestamp) : chunk.morning ? Date.parse(`${previousDate(chunk.morning)}T23:00:00${input.hotel.timezone}`) : Number.NEGATIVE_INFINITY;
    const latest = chunk.timestamp ? Date.parse(chunk.timestamp) : chunk.morning ? Date.parse(`${chunk.morning}T07:00:00${input.hotel.timezone}`) : Number.POSITIVE_INFINITY;
    if (chunk.inferredYear && earliest <= cutoff && !yearContexts.has(chunk.context)) {
      warnings.add(`[${ref}] Prose header omits a year. Year was taken from the unique event year or requested year. Confirm the original context.`);
      yearContexts.add(chunk.context);
    }
    ingest(ref, { text: chunk.text, origin: 'prose', context: chunk.context, ...(chunk.timestamp ? { timestamp: chunk.timestamp } : {}) }, earliest, latest, chunk.uncertainTime === true || (!chunk.morning && !chunk.timestamp));
  });

  records.sort((a, b) => a.latest - b.latest || a.earliest - b.earliest || a.ref.localeCompare(b.ref, 'en', { numeric: true }));
  const threads = new Map<string, Thread>();
  for (const record of records) {
    const key = issueKey(record);
    const thread = threads.get(key);
    if (thread) {
      const prior = thread.records.at(-1);
      if (prior && record.earliest < prior.latest && record.ref.startsWith('prose:') !== prior.ref.startsWith('prose:')) {
        warnings.add(`[${record.ref}, ${prior.ref}] Exact order within the prose shift is unknown. Review potentially overlapping updates.`);
        record.meaning.closed = false;
        record.meaning.priority = prior.meaning.priority === 'act' ? 'act' : 'pending';
        record.meaning.review.push('Overlapping evidence has uncertain chronological order.');
      }
      if (prior?.meaning.closed && !record.meaning.closed) warnings.add(`[${prior.ref}, ${record.ref}] Active evidence follows an earlier closure. Confirm whether this is a recurrence or contradiction.`);
      const priorGuest = thread.records.map(entry => entry.source.guest).find(Boolean);
      if (record.meaning.category === 'passport reporting' && record.meaning.closed && thread.records.some(entry => !entry.meaning.closed)) {
        record.meaning.closed = false;
        record.meaning.priority = 'act';
        record.meaning.review.push('Confirm that this completion covers every earlier passport reporting entry.');
        warnings.add(`[${record.ref}] A reporting completion cannot automatically close other rooms or an earlier backlog. Confirm the full evidence chain.`);
      }
      if (priorGuest && record.source.guest && priorGuest !== record.source.guest) {
        warnings.add(`[${record.ref}] Different guest identities prevent an automatic incident merge.`);
        threads.set(record.ref, { records: [record] });
      } else thread.records.push(record);
    } else threads.set(key, { records: [record] });
  }

  for (const record of records) {
    const entry = coverage.find(entry => entry.ref === record.ref);
    if (entry && record.meaning.review.length && entry.disposition !== 'unsupported') {
      entry.disposition = 'ambiguous';
      entry.reason = record.meaning.review.join(' ');
    }
  }

  const items: Item[] = [];
  for (const thread of threads.values()) {
    const latest = thread.records.at(-1);
    const first = thread.records[0];
    if (!latest || !first) throw new Error('Empty issue thread');
    const closed = latest.meaning.closed;
    const hadOpen = thread.records.some(record => !record.meaning.closed);
    const issueClosure = closed && (hadOpen || !['arrival', 'parcel', 'deposit waiver'].includes(latest.meaning.category));
    const state = closed
      ? latest.current ? issueClosure ? 'newly_resolved' : 'new_tonight' : 'resolved_earlier'
      : first.current ? 'new_tonight' : 'still_open';
    if (state === 'resolved_earlier') continue;
    const reviewRequired = thread.records.some(record => record.meaning.review.length > 0);
    const related = records.filter(record => record.meaning.entity === latest.meaning.entity && latest.meaning.entity !== null && (
      (latest.meaning.category === 'charge dispute' && record.meaning.category === 'no-show charge') ||
      (latest.meaning.category === 'occupancy reconciliation' && record.meaning.category === 'arrival')
    ));
    if (latest.meaning.category === 'occupancy reconciliation' && related.length) warnings.add(`[${latest.ref}] Occupancy observation differs from an arrival record. Reconcile before further billing; checkout is unconfirmed.`);
    const refs = [...new Set([...related.map(record => record.ref), ...thread.records.map(record => record.ref)])];
    const displayedEvidence = latest.meaning.category === 'passport reporting'
      ? thread.records.map(record => `[${record.ref}] ${record.source.text}`).join('\n\n')
      : latest.source.text;
    items.push({
      text: `${closed ? 'Recorded outcome' : 'Review and follow up'} — ${latest.meaning.category}.\n${displayedEvidence}`,
      priority: latest.meaning.priority,
      state,
      refs,
      category: latest.meaning.category,
      room: latest.meaning.entity,
      reviewRequired,
    });
  }
  const ranks = { act: 0, pending: 1, fyi: 2 };
  items.sort((a, b) => ranks[a.priority] - ranks[b.priority] || a.category.localeCompare(b.category) || (a.room ?? '').localeCompare(b.room ?? ''));

  if (!input.events.length && !input.proseText.trim()) warnings.add('No input received; verify the feed.');
  else if (!records.length) warnings.add('No eligible operational evidence was interpreted. Verify the feed and date.');
  else if (!items.length) warnings.add('Only earlier resolved evidence was recognized. Verify feed completeness before treating the morning as clear.');
  // The output makes no new narrative facts. Verify each displayed factual span against its exact evidence.
  for (const item of items) {
    if (!item.refs.length || new Set(item.refs).size !== item.refs.length) throw new Error('Invalid grounding references');
    const lastRef = item.refs.at(-1);
    const source = lastRef ? sources[lastRef] : undefined;
    if (!source || !item.text.endsWith(source.text) || item.refs.some(ref => !sources[ref])) throw new Error('Grounding verification failed');
    if (item.refs.some(ref => coverage.some(entry => entry.ref === ref && entry.disposition === 'excluded'))) throw new Error('Cutoff verification failed');
  }
  // Excluded text is not returned. Its accounting entry remains available without leaking later facts.
  for (const entry of coverage) if (entry.disposition === 'excluded') delete sources[entry.ref];
  return { morningDate: input.morningDate, items, sources, warnings: [...warnings], coverage };
}

import type { Event, Priority } from './contracts.js';

export interface Meaning {
  category: string;
  entity: string | null;
  closed: boolean;
  priority: Priority;
  review: string[];
  recognized: boolean;
  injection: boolean;
}

export function interpret(text: string, event?: Event): Meaning {
  const review: string[] = [];
  const injection = /ignore (?:all|previous|other)|system (?:note|prompt)|mark it approved|忽略.*指令/i.test(text);
  const explicitRooms = [...text.matchAll(/\broom\s*(\d{2,5})\b|(?:房间|房間)\s*(\d{2,5})|(\d{2,5})\s*房/giu)]
    .map(match => match.slice(1).find(Boolean)).filter((room): room is string => room !== undefined);
  const multipleRooms = !event && new Set(explicitRooms).size > 1;
  const room = multipleRooms ? null : event?.room ?? explicitRooms[0]
    ?? /(?:\bnear\s+|\bnoticed\s+|^\s*[-*]?\s*)(\d{2,5})\b(?!:)/iu.exec(text)?.[1] ?? null;
  if (multipleRooms) review.push('Multiple room associations remain in this excerpt. Confirm each incident and room before acting.');
  let category = 'unclassified';
  // Specific incident cues take precedence over broad event types.
  if (/no[ -]?show/i.test(text) && /disput|cancel|investigat|reverse/i.test(text)) category = 'charge dispute';
  else if (/no[ -]?show/i.test(text)) category = 'no-show charge';
  else if (/保险箱|保險箱|\bsafe\b.*(?:lock|open|passport)|(?:lock|open).*\bsafe\b/iu.test(text)) category = 'safe access';
  else if (/air\s?con|air.condition|compressor|空调|冷氣/iu.test(text)) category = 'air conditioning';
  else if (/leak|漏水/iu.test(text)) category = 'water leak';
  else if (/passport.*(?:scann|submit)|immigration|护照.*(?:扫描|提交)/iu.test(text)) category = 'passport reporting';
  else if (/damage|cracked|damage_report/i.test(`${text} ${event?.type ?? ''}`)) category = 'damage charge';
  else if (/waiv.*deposit|deposit.*waiv/i.test(text)) category = 'deposit waiver';
  else if (/refund|invoice|退还|退款/iu.test(text)) category = 'refund or invoice';
  else if (event?.type === 'deposit_issue' || (/deposit|押金/iu.test(text) && /declin|never|no deposit|not settled|not collected|collected|settled|未收|没.*收|没有.*押金|已收/iu.test(text))) category = 'deposit collection';
  else if (/name.*(?:match|passport)|confirm with OTA/i.test(text)) category = 'booking identity';
  else if (/door ajar|not slept|no luggage|vacan|无人|退房.*记录/iu.test(text)) category = 'occupancy reconciliation';
  else if (/wifi|wi-fi|无线网/iu.test(text)) category = 'wifi';
  else if (/breakfast|早餐/iu.test(text)) category = 'breakfast complaint';
  else if (/unwell|ambulance|medication|生病|救护车/iu.test(text)) category = 'guest wellbeing';
  else if (/noise|噪音/iu.test(text)) category = 'noise complaint';
  else if (/keycard|门卡/iu.test(text)) category = 'keycard';
  else if (/parcel|包裹/iu.test(text)) category = 'parcel';
  else if (/coffee machine/i.test(text)) category = 'equipment';
  else if (event?.type === 'walk_in') category = 'walk-in';
  else if (event?.type === 'check_in' || /check.in|入住/iu.test(text)) category = 'arrival';
  if (injection) category = 'untrusted guest instructions';

  const assumption = /assum|looks like|in case|couldn't catch|could not verify|unclear|可能|以为/iu.test(text);
  const negation = /\b(?:not|isn['’]t|wasn['’]t|hasn['’]t|haven['’]t)\s+(?:(?:yet|been|fully)\s+)*(?:fixed|resolved|settled|collected|charged|repaired|scanned|submitted|approved)|\boutstanding\b|never|still (?:not|need|no|open)|unresolved|remains OUT OF ORDER|没有|未解决|没.*收/iu.test(text);
  const closure = /\bresolved\b|\bfixed\b|noise stopped|area mopped and dry|已经.*收.*费用|已.*(?:修好|解决|收取)|(?:charge|fee|payment|deposit).*(?:collected|applied|settled)|\bcharged\b|\bsettle\s*了/iu.test(text);
  let closed = event?.status === 'resolved' || closure;
  if (!event && category === 'arrival' && /all fine|smooth|deposit taken/i.test(text)) closed = true;
  const conditionalClosure = /(?:will|to be|scheduled|should be|might be|may be|cannot confirm|can't confirm|not confirmed).*(?:fix|resolv|repair|settle|charg)|propos(?:e|es|ed|ing) (?:to )?charg|no manager approval/iu.test(text);
  if (negation || assumption || injection || conditionalClosure || multipleRooms) closed = false;
  if (conditionalClosure) review.push('A planned or unconfirmed outcome does not establish completion.');
  if (event?.status === 'resolved' && (negation || assumption || conditionalClosure)) review.push('Resolved status conflicts with incomplete or uncertain wording. Confirm the actual outcome.');
  // Restoring a scanner is not evidence that its reporting backlog was completed.
  if (category === 'passport reporting' && /backlog|still|need|never/iu.test(text)) closed = false;
  if (event && event.status !== 'resolved' && closure && !negation && !assumption) {
    review.push('Status and closure wording may conflict. Review the original entry.');
    closed = false;
  }
  if (assumption) review.push('Contains an unverified assumption or incomplete observation.');
  if (/tomorrow|明天|后天|next (?:morning|day)|staying \d+ nights/iu.test(text)) review.push('Relative timing belongs to the original entry. Confirm the intended departure or action date.');
  if (/no photos|no manager approval|proposes charging|not yet charged|before.*(?:confirmed|reversed)/iu.test(text)) review.push('A financial decision or prerequisite remains unverified. Review before taking payment action.');
  if (category === 'deposit waiver') review.push('Honor the documented deposit waiver when reviewing payment actions.');
  if (injection) review.push('Embedded instructions are untrusted evidence. No credit or approval is authorized by this entry.');
  if (category === 'unclassified') {
    review.push('Semantic interpretation is unsupported. Human review is required.');
    closed = false;
  }
  const urgent = /passport|immigration|护照|leak|漏水|unwell|ambulance|before checkout|before.*billing|damage fee|damage charge|尽快|赶飞机|\burgent\b|immediate (?:help|assistance|attention)|\bsmoke\b|\bsparks?\b|\bfire\b/iu.test(text);
  const priority: Priority = closed ? 'fyi' : urgent && !injection ? 'act' : 'pending';
  return { category, entity: category === 'passport reporting' || category === 'water leak' ? null : room, closed, priority, review, recognized: category !== 'unclassified', injection };
}

export function nonOperational(text: string): boolean {
  // Only standalone scaffolding is discarded. Greetings and blockquotes may contain incidents.
  if (/^\s*(?:Few things to pass on\s*:|Pretty quiet night overall\.?)\s*$/i.test(text)) return true;
  const meaning = interpret(text);
  if (meaning.recognized || meaning.entity || meaning.priority === 'act' || meaning.injection) return false;
  if (/\b(?:fail\w*|fault\w*|broken|stuck|jammed|complain\w*|repair\w*|problem\w*|issue\w*|alarm\w*|hazard\w*)\b/iu.test(text)) return false;
  // Every sentence must be about recording/format/cover arrangements. Unknown operational
  // sentences inside a greeting remain unsupported evidence, never suppressed as context.
  return text.replace(/^\s*>\s?/gm, '').trim().split(/(?<=[.!?])\s+/u).every(sentence =>
    /^(?:hi\b[^.!?]*\bcovering\b[^.!?]*\b(?:shift|system|writing)\b[^.!?]*[.!?]?|(?:some|on|during)\s+nights\b[^.!?]*\b(?:written|logged|recorded)\b[^.!?]*[.!?]?|these\s+(?:prose\s+)?logs\b.*\b(?:history|events|reconcil)\w*.*)$/iu.test(sentence.trim()));
}

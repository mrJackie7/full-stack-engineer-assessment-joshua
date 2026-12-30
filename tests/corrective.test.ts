import { describe, expect, it } from 'vitest';
import { readFile } from 'node:fs/promises';
import { generateHandover } from '../dist/handover.js';

const base = { hotel: { id: 'corrective', name: 'Synthetic', timezone: '+08:00' }, events: [], morningDate: '2026-05-30' };
const run = (text: string) => generateHandover({ ...base, proseText: `## Morning 2026-05-30\n\n${text}` });

describe('C01 Q01 reproductions and unseen variants', () => {
  it.each([
    "Room 601 aircon isn't fixed. Repair is outstanding.",
    'Room 719 aircon isn’t repaired; work remains outstanding.',
    'Room 802 aircon has not been fixed.',
    'Room 914 aircon fixed? Not confirmed; repair outstanding.',
  ])('F01 keeps negative or outstanding completion active: %s', text => {
    expect(run(text).items[0]?.state).toBe('new_tonight');
    expect(run(text).items[0]?.priority).toBe('pending');
  });
  it('F01 still accepts affirmative completion', () => {
    expect(run('Room 719 aircon fixed and resolved.').items[0]).toMatchObject({ state: 'newly_resolved', priority: 'fyi' });
  });
  it.each(['08:15', '07:01', '12:30'])('F02 excludes dated clock %s after cutoff', time => {
    const output = run(`${time} — Room 602 aircon failed after the night shift ended.`);
    expect(output.items).toHaveLength(0);
    expect(Object.keys(output.sources)).toHaveLength(0);
    expect(output.coverage[0]?.disposition).toBe('excluded');
  });
  it.each(['07:00', '06:59', '23:45', '[01:25]'])('F02 retains in-window clocks without treating them as rooms: %s', time => {
    expect(run(`${time} — Room 817 aircon failed.`).items[0]).toMatchObject({ room: '817', state: 'new_tonight' });
  });
  it('F02 undated clocks cannot establish an in-window resolution', () => {
    const output = generateHandover({ ...base, proseText: '06:15 — Room 817 aircon fixed.' });
    expect(output.items[0]).toMatchObject({ room: '817', reviewRequired: true });
    expect(output.items[0]?.state).not.toBe('newly_resolved');
  });
  it.each([
    ['Room 603 aircon not cooling. Room 604 safe is locked with a passport inside and the guest must catch a flight.', '603', '604'],
    ['Room 819 aircon failed; Room 927 safe locked with passport inside.', '819', '927'],
    ['Room 927 safe locked with passport inside. Room 819 aircon failed.', '819', '927'],
  ])('F03 associates separate incidents with their own rooms', (text, airconRoom, safeRoom) => {
    const output = run(text);
    expect(output.items).toHaveLength(2);
    expect(output.items.find(item => item.category === 'safe access')).toMatchObject({ room: safeRoom, priority: 'act' });
    expect(output.items.find(item => item.category === 'air conditioning')).toMatchObject({ room: airconRoom, priority: 'pending' });
    for (const source of Object.values(output.sources)) expect(text.includes(source.text)).toBe(true);
  });
  it('F03 flags unresolved multi-room association rather than choosing the first room', () => {
    const output = run('Room 819 and room 927 have aircon failures.');
    expect(output.items[0]).toMatchObject({ room: null, reviewRequired: true });
    expect(output.warnings.join()).toContain('Multiple room');
  });
  it.each([
    'Room 605 has smoke coming from an electrical socket. Urgent assistance required.',
    'Room 821 has an unfamiliar hazard. Immediate assistance required.',
    'Room 927 reports sparks from a socket.',
  ])('F04 preserves urgent unsupported evidence: %s', text => {
    expect(run(text).items[0]).toMatchObject({ priority: 'act', reviewRequired: true });
  });
  it('F04 ordinary unsupported material remains pending', () => {
    expect(run('Room 821 has an unfamiliar request.').items[0]?.priority).toBe('pending');
  });
  it.each(['2026-05-29', '2026-05-30'])('F05 retains supplied context without false work for %s', async morningDate => {
    const fixture: unknown = JSON.parse(await readFile('data/events.json', 'utf8'));
    if (typeof fixture !== 'object' || fixture === null) throw new Error('Invalid fixture');
    const output = generateHandover({ ...fixture, morningDate, proseText: await readFile('data/night-logs.md', 'utf8') });
    const context = output.coverage.filter(entry => entry.disposition === 'non_operational');
    expect(context.length).toBeGreaterThanOrEqual(3);
    expect(output.items.some(item => item.category === 'unclassified')).toBe(false);
    for (const entry of context) expect(output.sources[entry.ref]?.text).toBeTruthy();
  });
  it('F05 greetings containing operational evidence are retained', () => {
    expect(run('Hi all, covering tonight. Room 721 aircon failed.').items[0]?.category).toBe('air conditioning');
    expect(run('> These logs describe history. Room 721 safe locked with passport inside.').items[0]?.priority).toBe('act');
  });
  it.each([
    'Hi team, covering the shift, writing by hand.',
    '> On nights with relief cover the shift is recorded in prose. These logs preserve history.',
  ])('F05 recognizes unseen recording context with provenance: %s', text => {
    const output = run(text);
    expect(output.items).toHaveLength(0);
    expect(output.coverage[0]?.disposition).toBe('non_operational');
    expect(output.sources['prose:1']?.text).toBe(text);
  });
  it.each([
    'Hi team, covering the shift, writing by hand; the lift door is jammed.',
    'These logs preserve history. A lift door is jammed.',
  ])('F05 does not hide unfamiliar operational work in context: %s', text => {
    expect(run(text).items[0]?.reviewRequired).toBe(true);
    expect(run(text).coverage[0]?.disposition).toBe('unsupported');
  });
  it.each(['7:00', '12:15 am', '11:30 PM'])('F02 supports additional valid clock forms: %s', time => {
    expect(run(`${time} — Room 817 aircon failed.`).items[0]).toMatchObject({ room: '817', state: 'new_tonight' });
  });
  it.each(['07:00:01', '6:15 PM', '8:15'])('F02 excludes late clock forms: %s', time => {
    expect(run(`${time} — Room 817 aircon failed.`).items).toHaveLength(0);
  });
  it.each(['25:00', '06:90', '00:15 AM'])('F02 invalid prose clocks are uncertain and cannot close: %s', time => {
    expect(run(`${time} — Room 817 aircon fixed.`).items[0]).toMatchObject({ room: '817', reviewRequired: true, state: 'still_open' });
  });
  it('F02 separates adjacent clock lines and excludes only the late entry', () => {
    const output = run('06:15 — Room 817 aircon failed.\n08:15 — Room 927 safe locked.');
    expect(output.items).toHaveLength(1);
    expect(output.items[0]?.room).toBe('817');
    expect(JSON.stringify(output.sources)).not.toContain('927');
  });
});

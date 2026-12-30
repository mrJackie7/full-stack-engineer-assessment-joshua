import { readFile } from 'node:fs/promises';
const fixture = JSON.parse(await readFile(new URL('../data/events.json', import.meta.url), 'utf8'));
const proseText = await readFile(new URL('../data/night-logs.md', import.meta.url), 'utf8');
console.log(JSON.stringify({ hotel: fixture.hotel, events: fixture.events, proseText, morningDate: process.argv[2] ?? '2026-05-30' }));

import { afterEach, describe, expect, it } from 'vitest';
import type { Server } from 'node:http';
import { createApp } from '../dist/app.js';

const servers: Server[] = [];
async function start(options: Parameters<typeof createApp>[0] = {}) {
  const app = createApp({ log: () => {}, ...options });
  const server = app.listen(0, '127.0.0.1');
  servers.push(server);
  await new Promise<void>(resolve => server.once('listening', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Missing test address');
  return `http://127.0.0.1:${address.port}`;
}
afterEach(async () => { await Promise.all(servers.splice(0).map(server => new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve())))); });
const request = { hotel: { id: 'test', name: 'Test Hotel', timezone: '+08:00' }, events: [], proseText: '', morningDate: '2026-05-30' };

describe('HTTP entry points and failures', () => {
  it('serves browser, sample and health from one process', async () => {
    const url = await start();
    const root = await fetch(url);
    expect(root.status).toBe(200);
    expect(await root.text()).toContain('Morning handover');
    expect(root.headers.get('content-security-policy')).toContain("script-src 'self'");
    expect((await fetch(`${url}/health`)).status).toBe(200);
    const sample = await fetch(`${url}/sample`);
    expect(sample.status).toBe(200);
    const input: unknown = await sample.json();
    expect(input).toHaveProperty('events');
  });
  it('returns empty feed warning and correlation header', async () => {
    const url = await start();
    const response = await fetch(`${url}/handover`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(request) });
    expect(response.status).toBe(200);
    expect(response.headers.get('x-request-id')).toBeTruthy();
    expect(await response.json()).toHaveProperty('warnings', ['No input received; verify the feed.']);
  });
  it.each(['{broken', '{"events":"wrong"}', 'null'])('rejects malformed input %s', async body => {
    const url = await start();
    const response = await fetch(`${url}/handover`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
    expect(response.status).toBe(400);
    expect(await response.json()).toHaveProperty('code');
  });
  it('reports generation failure with non-success and safe output', async () => {
    const url = await start({ generate: () => { throw new Error('SECRET_STACK_DETAIL'); } });
    const response = await fetch(`${url}/handover`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(request) });
    expect(response.status).toBe(500);
    const text = await response.text();
    expect(text).toContain('GENERATION_FAILED');
    expect(text).not.toContain('SECRET_STACK_DETAIL');
    expect(text).not.toContain('"items"');
  });
});

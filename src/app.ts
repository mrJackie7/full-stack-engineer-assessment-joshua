import express from 'express';
import type { ErrorRequestHandler } from 'express';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { requestSchema } from './contracts.js';
import { generateHandover } from './handover.js';

interface AppOptions { generate?: typeof generateHandover; log?: (value: Record<string, unknown>) => void; }

export function createApp(options: AppOptions = {}) {
  const app = express();
  const generate = options.generate ?? generateHandover;
  const log = options.log ?? (value => console.log(JSON.stringify(value)));
  app.disable('x-powered-by');
  app.use((request, response, next) => {
    const requestId = randomUUID();
    response.locals.requestId = requestId;
    response.setHeader('X-Request-Id', requestId);
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
    response.on('finish', () => log({ requestId, hotelId: response.locals.hotelId ?? null, morningDate: response.locals.morningDate ?? null, stage: 'request', result: response.statusCode, reason: response.locals.reason ?? 'completed', method: request.method, path: request.path }));
    next();
  });
  app.use(express.json({ limit: '2mb' }));
  app.get('/health', (_request, response) => response.json({ status: 'ok' }));
  app.get('/sample', async (_request, response, next) => {
    try {
      const [eventsText, proseText] = await Promise.all([
        readFile(new URL('../data/events.json', import.meta.url), 'utf8'),
        readFile(new URL('../data/night-logs.md', import.meta.url), 'utf8'),
      ]);
      const fixture: unknown = JSON.parse(eventsText);
      if (typeof fixture !== 'object' || fixture === null) throw new Error('Invalid sample fixture');
      const parsed = requestSchema.parse({ ...fixture, morningDate: '2000-01-01', proseText });
      response.json({ hotel: parsed.hotel, events: parsed.events, proseText });
    } catch (error) { next(error); }
  });
  app.post('/handover', (request, response, next) => {
    const parsed = requestSchema.safeParse(request.body);
    if (!parsed.success) {
      response.locals.reason = 'invalid_input';
      response.status(400).json({ error: 'Invalid handover input', code: 'INVALID_INPUT', details: parsed.error.issues.map(issue => ({ path: issue.path, message: issue.message })) });
      return;
    }
    const input = parsed.data;
    response.locals.hotelId = input.hotel.id;
    response.locals.morningDate = input.morningDate;
    log({ requestId: response.locals.requestId, hotelId: input.hotel.id, morningDate: input.morningDate, stage: 'generation_start', reason: 'deterministic', events: input.events.length });
    try {
      const output = generate(input);
      log({ requestId: response.locals.requestId, hotelId: input.hotel.id, morningDate: input.morningDate, stage: 'generation_verified', reason: 'evidence_quotes_verified', items: output.items.length, warnings: output.warnings.length, coverage: output.coverage.reduce<Record<string, number>>((counts, entry) => { counts[entry.disposition] = (counts[entry.disposition] ?? 0) + 1; return counts; }, {}) });
      response.json(output);
    } catch (error) { next(error); }
  });
  app.use(express.static(fileURLToPath(new URL('../public/', import.meta.url))));
  const handleError: ErrorRequestHandler = (error: unknown, _request, response, _next) => {
    const malformed = error instanceof SyntaxError && 'body' in error;
    const tooLarge = typeof error === 'object' && error !== null && 'type' in error && error.type === 'entity.too.large';
    const status = malformed ? 400 : tooLarge ? 413 : 500;
    const code = malformed ? 'MALFORMED_JSON' : tooLarge ? 'INPUT_TOO_LARGE' : 'GENERATION_FAILED';
    response.locals.reason = code;
    log({ requestId: response.locals.requestId, hotelId: response.locals.hotelId ?? null, morningDate: response.locals.morningDate ?? null, stage: 'failure', error: code, reason: code });
    response.status(status).json({ error: status === 500 ? 'Handover generation failed. Retry or contact the operator.' : 'Invalid JSON input or request size.', code });
  };
  app.use(handleError);
  return app;
}

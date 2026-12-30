import { createApp } from './app.js';

const port = Number(process.env.PORT ?? 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT');
createApp().listen(port, '0.0.0.0', () => console.log(JSON.stringify({ hotelId: null, morningDate: null, stage: 'listening', reason: 'startup', port })));

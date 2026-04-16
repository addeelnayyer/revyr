import { http, HttpResponse, delay } from 'msw';
import { devices } from '@/mocks/fixtures';

export const deviceHandlers = [
  http.get('/api/devices', async () => {
    await delay(300);
    return HttpResponse.json(devices);
  }),
];

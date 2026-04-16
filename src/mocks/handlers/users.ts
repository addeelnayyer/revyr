import { http, HttpResponse, delay } from 'msw';
import { users, getUserDetail } from '@/mocks/fixtures';

export const userHandlers = [
  http.get('/api/users', async () => {
    await delay(300);
    return HttpResponse.json(users);
  }),

  http.get('/api/users/:id', async ({ params }) => {
    await delay(200);
    const detail = getUserDetail(params.id as string);
    if (!detail) {
      return new HttpResponse(null, { status: 404 });
    }
    return HttpResponse.json(detail);
  }),
];

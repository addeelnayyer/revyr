import { http, HttpResponse, delay } from 'msw';
import { calls, getCallDetail } from '@/mocks/fixtures';
import type { CallFilters, PaginatedResponse, Call } from '@/types';

export const callHandlers = [
  http.get('/api/calls', async ({ request }) => {
    await delay(300);
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') ?? '1');
    const pageSize = parseInt(url.searchParams.get('pageSize') ?? '10');
    const search = url.searchParams.get('search') ?? '';
    const status = url.searchParams.get('status') as CallFilters['status'] | null;
    const direction = url.searchParams.get('direction') as CallFilters['direction'] | null;
    const sortBy = url.searchParams.get('sortBy') ?? 'startedAt';
    const sortOrder = (url.searchParams.get('sortOrder') ?? 'desc') as 'asc' | 'desc';

    let filtered = [...calls];

    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.callerName.toLowerCase().includes(q) ||
          c.calleeName.toLowerCase().includes(q) ||
          c.callerNumber.includes(q) ||
          c.calleeNumber.includes(q),
      );
    }
    if (status) filtered = filtered.filter((c) => c.status === status);
    if (direction) filtered = filtered.filter((c) => c.direction === direction);

    filtered.sort((a, b) => {
      const aVal = a[sortBy as keyof Call];
      const bVal = b[sortBy as keyof Call];
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortOrder === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
      }
      return 0;
    });

    const total = filtered.length;
    const start = (page - 1) * pageSize;
    const data = filtered.slice(start, start + pageSize);

    return HttpResponse.json({
      data,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    } satisfies PaginatedResponse<Call>);
  }),

  http.get('/api/calls/:id', async ({ params }) => {
    await delay(200);
    const detail = getCallDetail(params.id as string);
    if (!detail) {
      return new HttpResponse(null, { status: 404 });
    }
    return HttpResponse.json(detail);
  }),
];

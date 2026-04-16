import { http, HttpResponse, delay } from 'msw';
import { crmStatuses } from '@/mocks/fixtures';
import type { CrmProvider } from '@/types';

export const crmHandlers = [
  http.get('/api/crm-status', async () => {
    await delay(300);
    return HttpResponse.json(crmStatuses);
  }),

  http.post('/api/crm/:provider/connect', async ({ params }) => {
    await delay(800);
    const provider = params.provider as CrmProvider;
    const crm = crmStatuses.find((c) => c.provider === provider);
    if (!crm) return new HttpResponse(null, { status: 404 });

    crm.status = 'pending';
    crm.errorMessage = null;
    return HttpResponse.json(crm);
  }),

  http.post('/api/crm/:provider/disconnect', async ({ params }) => {
    await delay(500);
    const provider = params.provider as CrmProvider;
    const crm = crmStatuses.find((c) => c.provider === provider);
    if (!crm) return new HttpResponse(null, { status: 404 });

    crm.status = 'disconnected';
    crm.lastSyncAt = null;
    crm.recordsSynced = 0;
    return HttpResponse.json(crm);
  }),

  http.post('/api/crm/:provider/retry', async ({ params }) => {
    await delay(1000);
    const provider = params.provider as CrmProvider;
    const crm = crmStatuses.find((c) => c.provider === provider);
    if (!crm) return new HttpResponse(null, { status: 404 });

    crm.status = 'connected';
    crm.errorMessage = null;
    crm.lastSyncAt = new Date().toISOString();
    return HttpResponse.json(crm);
  }),
];

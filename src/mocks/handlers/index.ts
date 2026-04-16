import { callHandlers } from './calls';
import { userHandlers } from './users';
import { deviceHandlers } from './devices';
import { crmHandlers } from './crm';

export const handlers = [
  ...callHandlers,
  ...userHandlers,
  ...deviceHandlers,
  ...crmHandlers,
];

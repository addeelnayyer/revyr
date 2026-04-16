import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppShell } from '@/components/layout';
import CallLogsPage from '@/pages/call-logs';
import CallDetailsPage from '@/pages/call-details';
import UsersPage from '@/pages/users';
import UserDetailsPage from '@/pages/users/detail';
import DevicesPage from '@/pages/devices';
import CrmStatusPage from '@/pages/crm-status';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <Navigate to="/calls" replace /> },
      { path: 'calls', element: <CallLogsPage /> },
      { path: 'calls/:id', element: <CallDetailsPage /> },
      { path: 'users', element: <UsersPage /> },
      { path: 'users/:id', element: <UserDetailsPage /> },
      { path: 'devices', element: <DevicesPage /> },
      { path: 'crm-status', element: <CrmStatusPage /> },
    ],
  },
], {
  basename: import.meta.env.BASE_URL.replace(/\/$/, ''),
});

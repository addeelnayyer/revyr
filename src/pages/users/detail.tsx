import { useParams, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { ArrowLeft, Phone, Monitor, Clock, Calendar, Mail, Hash } from 'lucide-react';
import { useUserDetail } from '@/api/users';
import { PageContainer } from '@/components/layout';
import { Card, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable, type Column } from '@/components/data-table';
import { LoadingSkeleton, ErrorState, EmptyState } from '@/components/states';
import { getInitials, formatDuration, formatPhoneNumber } from '@/lib/utils';
import type { Call, Device } from '@/types';

export default function UserDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: user, isLoading, isError, refetch } = useUserDetail(id!);

  if (isLoading) return <PageContainer title="User Details"><LoadingSkeleton rows={6} /></PageContainer>;
  if (isError || !user) {
    return (
      <PageContainer title="User Details">
        <ErrorState title="User not found" onRetry={() => refetch()} />
      </PageContainer>
    );
  }

  const callColumns: Column<Call>[] = [
    {
      key: 'callerName',
      header: 'Contact',
      render: (call) => (
        <span className="font-medium text-gray-900 dark:text-white">
          {call.direction === 'inbound' ? call.callerName : call.calleeName}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (call) => (
        <Badge variant={call.status === 'answered' ? 'success' : call.status === 'missed' ? 'error' : 'warning'}>
          {call.status}
        </Badge>
      ),
    },
    {
      key: 'duration',
      header: 'Duration',
      render: (call) => (
        <span className="text-gray-500">{call.duration > 0 ? formatDuration(call.duration) : '—'}</span>
      ),
    },
    {
      key: 'startedAt',
      header: 'Date',
      render: (call) => (
        <span className="text-gray-500">{format(new Date(call.startedAt), 'MMM d, h:mm a')}</span>
      ),
    },
  ];

  const deviceColumns: Column<Device>[] = [
    {
      key: 'name',
      header: 'Device',
      render: (d) => <span className="font-medium text-gray-900 dark:text-white">{d.name}</span>,
    },
    {
      key: 'type',
      header: 'Type',
      render: (d) => <span className="capitalize text-gray-600 dark:text-gray-300">{d.type.replace('-', ' ')}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (d) => (
        <Badge variant={d.status === 'online' ? 'success' : d.status === 'offline' ? 'default' : 'error'}>
          {d.status}
        </Badge>
      ),
    },
  ];

  return (
    <PageContainer
      title="User Details"
      actions={
        <Button variant="ghost" onClick={() => navigate('/users')}>
          <ArrowLeft className="h-4 w-4" />
          Back to users
        </Button>
      }
    >
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile Card */}
        <Card>
          <div className="flex flex-col items-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
              {getInitials(user.name)}
            </div>
            <h2 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">{user.name}</h2>
            <div className="mt-1 flex items-center gap-2">
              <Badge variant={user.role === 'admin' ? 'info' : user.role === 'manager' ? 'warning' : 'default'}>
                {user.role}
              </Badge>
              <Badge variant={user.status === 'active' ? 'success' : 'default'}>{user.status}</Badge>
            </div>
            <div className="mt-4 w-full space-y-2 text-left">
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <Mail className="h-4 w-4 shrink-0" />
                <span className="truncate">{user.email}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <Phone className="h-4 w-4 shrink-0" />
                <span>{formatPhoneNumber(user.phone)}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <Hash className="h-4 w-4 shrink-0" />
                <span>Ext. {user.extension}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <Calendar className="h-4 w-4 shrink-0" />
                <span>Joined {format(new Date(user.joinedAt), 'MMM d, yyyy')}</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Stats & Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: 'Total Calls', value: user.callCount, icon: Phone },
              { label: 'Avg Duration', value: formatDuration(user.avgCallDuration), icon: Clock },
              { label: 'Total Minutes', value: user.totalCallMinutes, icon: Clock },
              { label: 'Devices', value: user.assignedDevices.length, icon: Monitor },
            ].map((stat) => (
              <Card key={stat.label}>
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-gray-100 p-2 dark:bg-gray-800">
                    <stat.icon className="h-4 w-4 text-gray-500" />
                  </div>
                  <div>
                    <div className="text-lg font-bold text-gray-900 dark:text-white">{stat.value}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Recent Calls */}
          <Card padding={false}>
            <div className="p-6 pb-0">
              <CardHeader title="Recent Calls" description={`${user.recentCalls.length} calls`} />
            </div>
            {user.recentCalls.length > 0 ? (
              <div className="mt-4">
                <DataTable
                  columns={callColumns}
                  data={user.recentCalls}
                  keyExtractor={(call) => call.id}
                  onRowClick={(call) => navigate(`/calls/${call.id}`)}
                />
              </div>
            ) : (
              <EmptyState title="No recent calls" className="py-8" />
            )}
          </Card>

          {/* Assigned Devices */}
          <Card padding={false}>
            <div className="p-6 pb-0">
              <CardHeader title="Assigned Devices" description={`${user.assignedDevices.length} devices`} />
            </div>
            {user.assignedDevices.length > 0 ? (
              <div className="mt-4">
                <DataTable
                  columns={deviceColumns}
                  data={user.assignedDevices}
                  keyExtractor={(d) => d.id}
                />
              </div>
            ) : (
              <EmptyState title="No devices assigned" className="py-8" />
            )}
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}

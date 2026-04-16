import { useState } from 'react';
import { useDevices } from '@/api/devices';
import { PageContainer } from '@/components/layout';
import { DataTable, type Column } from '@/components/data-table';
import { StatusFilter } from '@/components/filters';
import { Badge } from '@/components/ui/badge';
import { LoadingSkeleton, EmptyState, ErrorState } from '@/components/states';
import { Monitor, Phone, Smartphone } from 'lucide-react';
import type { Device, DeviceType, DeviceStatus } from '@/types';

const typeOptions: { value: DeviceType; label: string }[] = [
  { value: 'desk-phone', label: 'Desk Phone' },
  { value: 'softphone', label: 'Softphone' },
  { value: 'mobile', label: 'Mobile' },
];

const statusOptions: { value: DeviceStatus; label: string }[] = [
  { value: 'online', label: 'Online' },
  { value: 'offline', label: 'Offline' },
  { value: 'unregistered', label: 'Unregistered' },
];

const deviceIcon: Record<DeviceType, typeof Monitor> = {
  'desk-phone': Phone,
  'softphone': Monitor,
  'mobile': Smartphone,
};

const statusBadgeVariant: Record<DeviceStatus, 'success' | 'default' | 'error'> = {
  online: 'success',
  offline: 'default',
  unregistered: 'error',
};

export default function DevicesPage() {
  const { data: allDevices, isLoading, isError, refetch } = useDevices();
  const [typeFilter, setTypeFilter] = useState<DeviceType | undefined>();
  const [statusFilter, setStatusFilter] = useState<DeviceStatus | undefined>();

  const devices = allDevices?.filter((d) => {
    if (typeFilter && d.type !== typeFilter) return false;
    if (statusFilter && d.status !== statusFilter) return false;
    return true;
  }) ?? [];

  const columns: Column<Device>[] = [
    {
      key: 'name',
      header: 'Device',
      render: (device) => {
        const Icon = deviceIcon[device.type];
        return (
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-gray-100 p-2 dark:bg-gray-800">
              <Icon className="h-4 w-4 text-gray-500" />
            </div>
            <div>
              <div className="font-medium text-gray-900 dark:text-white">{device.name}</div>
              <div className="text-xs text-gray-500">{device.model}</div>
            </div>
          </div>
        );
      },
    },
    {
      key: 'type',
      header: 'Type',
      render: (device) => (
        <span className="capitalize text-gray-600 dark:text-gray-300">
          {device.type.replace('-', ' ')}
        </span>
      ),
    },
    {
      key: 'assignedUser',
      header: 'Assigned To',
      render: (device) => (
        <span className="text-gray-600 dark:text-gray-300">
          {device.assignedUserName ?? '—'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (device) => (
        <div className="flex items-center gap-2">
          <div className={`h-2 w-2 rounded-full ${
            device.status === 'online' ? 'bg-emerald-500' :
            device.status === 'offline' ? 'bg-gray-400' : 'bg-red-500'
          }`} />
          <Badge variant={statusBadgeVariant[device.status]}>{device.status}</Badge>
        </div>
      ),
    },
    {
      key: 'ipAddress',
      header: 'IP Address',
      render: (device) => (
        <span className="font-mono text-xs text-gray-500 dark:text-gray-400">
          {device.ipAddress ?? '—'}
        </span>
      ),
    },
  ];

  if (isLoading) return <PageContainer title="Devices"><LoadingSkeleton rows={8} /></PageContainer>;
  if (isError) return <PageContainer title="Devices"><ErrorState onRetry={() => refetch()} /></PageContainer>;

  return (
    <PageContainer
      title="Devices"
      description={`${allDevices?.length ?? 0} registered devices`}
    >
      <div className="mb-4 flex flex-wrap gap-3">
        <StatusFilter
          label="Type"
          options={typeOptions}
          selected={typeFilter}
          onChange={setTypeFilter}
        />
        <StatusFilter
          label="Status"
          options={statusOptions}
          selected={statusFilter}
          onChange={setStatusFilter}
        />
      </div>

      {devices.length > 0 ? (
        <DataTable
          columns={columns}
          data={devices}
          keyExtractor={(d) => d.id}
        />
      ) : (
        <EmptyState
          title="No devices found"
          description="Try adjusting your filters."
        />
      )}
    </PageContainer>
  );
}

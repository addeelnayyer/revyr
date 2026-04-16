import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { PhoneIncoming, PhoneOutgoing, PhoneMissed, Voicemail, Mic } from 'lucide-react';
import { useCallLogs } from '@/api/calls';
import { PageContainer } from '@/components/layout';
import { DataTable, type Column } from '@/components/data-table';
import { SearchInput, StatusFilter } from '@/components/filters';
import { Badge } from '@/components/ui/badge';
import { LoadingSkeleton, EmptyState, ErrorState } from '@/components/states';
import { formatDuration, formatPhoneNumber } from '@/lib/utils';
import type { Call, CallStatus, CallDirection, CallFilters } from '@/types';

const statusOptions: { value: CallStatus; label: string }[] = [
  { value: 'answered', label: 'Answered' },
  { value: 'missed', label: 'Missed' },
  { value: 'voicemail', label: 'Voicemail' },
];

const directionOptions: { value: CallDirection; label: string }[] = [
  { value: 'inbound', label: 'Inbound' },
  { value: 'outbound', label: 'Outbound' },
];

const statusBadgeVariant: Record<CallStatus, 'success' | 'error' | 'warning'> = {
  answered: 'success',
  missed: 'error',
  voicemail: 'warning',
};

const statusIcon: Record<CallStatus, typeof PhoneIncoming> = {
  answered: PhoneIncoming,
  missed: PhoneMissed,
  voicemail: Voicemail,
};

export default function CallLogsPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<CallFilters>({
    page: 1,
    pageSize: 10,
    sortBy: 'startedAt',
    sortOrder: 'desc',
  });

  const { data, isLoading, isError, refetch } = useCallLogs(filters);

  const updateFilter = useCallback((updates: Partial<CallFilters>) => {
    setFilters((prev) => ({ ...prev, ...updates, page: 1 }));
  }, []);

  const columns: Column<Call>[] = [
    {
      key: 'direction',
      header: 'Dir',
      className: 'w-12',
      render: (call) => {
        const Icon = call.direction === 'inbound' ? PhoneIncoming : PhoneOutgoing;
        return (
          <Icon
            className={`h-4 w-4 ${call.direction === 'inbound' ? 'text-blue-500' : 'text-emerald-500'}`}
          />
        );
      },
    },
    {
      key: 'callerName',
      header: 'From',
      sortable: true,
      render: (call) => (
        <div>
          <div className="font-medium text-gray-900 dark:text-white">{call.callerName}</div>
          <div className="text-xs text-gray-500">{formatPhoneNumber(call.callerNumber)}</div>
        </div>
      ),
    },
    {
      key: 'calleeName',
      header: 'To',
      sortable: true,
      render: (call) => (
        <div>
          <div className="font-medium text-gray-900 dark:text-white">{call.calleeName}</div>
          <div className="text-xs text-gray-500">{formatPhoneNumber(call.calleeNumber)}</div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (call) => {
        const Icon = statusIcon[call.status];
        return (
          <Badge variant={statusBadgeVariant[call.status]}>
            <Icon className="mr-1 h-3 w-3" />
            {call.status}
          </Badge>
        );
      },
    },
    {
      key: 'duration',
      header: 'Duration',
      sortable: true,
      render: (call) => (
        <span className="text-gray-600 dark:text-gray-300">
          {call.duration > 0 ? formatDuration(call.duration) : '—'}
        </span>
      ),
    },
    {
      key: 'startedAt',
      header: 'Date',
      sortable: true,
      render: (call) => (
        <span className="text-gray-500 dark:text-gray-400">
          {format(new Date(call.startedAt), 'MMM d, yyyy h:mm a')}
        </span>
      ),
    },
    {
      key: 'recording',
      header: '',
      className: 'w-10',
      render: (call) =>
        call.hasRecording ? (
          <Mic className="h-4 w-4 text-blue-500" />
        ) : null,
    },
  ];

  if (isLoading) return <PageContainer title="Call Logs"><LoadingSkeleton rows={8} /></PageContainer>;
  if (isError) return <PageContainer title="Call Logs"><ErrorState onRetry={() => refetch()} /></PageContainer>;

  return (
    <PageContainer
      title="Call Logs"
      description={`${data?.total ?? 0} total calls`}
    >
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          value={filters.search ?? ''}
          onChange={(search) => updateFilter({ search })}
          placeholder="Search by name or number..."
          className="w-full sm:w-72"
        />
        <div className="flex flex-wrap gap-3">
          <StatusFilter
            label="Status"
            options={statusOptions}
            selected={filters.status}
            onChange={(status) => updateFilter({ status })}
          />
          <StatusFilter
            label="Direction"
            options={directionOptions}
            selected={filters.direction}
            onChange={(direction) => updateFilter({ direction })}
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        keyExtractor={(call) => call.id}
        onRowClick={(call) => navigate(`/calls/${call.id}`)}
        sortBy={filters.sortBy}
        sortOrder={filters.sortOrder}
        onSort={(key) =>
          setFilters((prev) => ({
            ...prev,
            sortBy: key,
            sortOrder: prev.sortBy === key && prev.sortOrder === 'asc' ? 'desc' : 'asc',
          }))
        }
        page={data?.page}
        totalPages={data?.totalPages}
        total={data?.total}
        onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
      />

      {data?.data.length === 0 && (
        <EmptyState
          title="No calls found"
          description="Try adjusting your filters or search query."
        />
      )}
    </PageContainer>
  );
}

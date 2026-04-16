import { format } from 'date-fns';
import { useCrmStatuses, useCrmAction } from '@/api/crm';
import { PageContainer } from '@/components/layout';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LoadingSkeleton, ErrorState } from '@/components/states';
import { CheckCircle, Clock, AlertTriangle, Unplug, RefreshCw, Link2, Unlink } from 'lucide-react';
import type { CrmConnectionStatus, CrmProvider } from '@/types';

const statusConfig: Record<CrmConnectionStatus, {
  icon: typeof CheckCircle;
  variant: 'success' | 'warning' | 'error' | 'default';
  label: string;
  color: string;
}> = {
  connected: { icon: CheckCircle, variant: 'success', label: 'Connected', color: 'text-emerald-500' },
  pending: { icon: Clock, variant: 'warning', label: 'Pending', color: 'text-amber-500' },
  error: { icon: AlertTriangle, variant: 'error', label: 'Error', color: 'text-red-500' },
  disconnected: { icon: Unplug, variant: 'default', label: 'Disconnected', color: 'text-gray-400' },
};

const providerLogos: Record<CrmProvider, string> = {
  salesforce: '☁️',
  hubspot: '🔶',
  zoho: '🟢',
};

export default function CrmStatusPage() {
  const { data: statuses, isLoading, isError, refetch } = useCrmStatuses();
  const crmAction = useCrmAction();

  if (isLoading) return <PageContainer title="CRM Integrations"><LoadingSkeleton rows={3} /></PageContainer>;
  if (isError) return <PageContainer title="CRM Integrations"><ErrorState onRetry={() => refetch()} /></PageContainer>;

  return (
    <PageContainer
      title="CRM Integrations"
      description="Manage your CRM connections and sync status"
    >
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {statuses?.map((crm) => {
          const config = statusConfig[crm.status];
          const StatusIcon = config.icon;
          const isMutating = crmAction.isPending;

          return (
            <Card key={crm.provider} className="flex flex-col">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{providerLogos[crm.provider]}</span>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {crm.displayName}
                    </h3>
                    <Badge variant={config.variant}>
                      <StatusIcon className="mr-1 h-3 w-3" />
                      {config.label}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex-1 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">Records Synced</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {crm.recordsSynced > 0 ? crm.recordsSynced.toLocaleString() : '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">Last Sync</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {crm.lastSyncAt
                      ? format(new Date(crm.lastSyncAt), 'MMM d, h:mm a')
                      : '—'}
                  </span>
                </div>
                {crm.errorMessage && (
                  <div className="rounded-lg bg-red-50 p-3 text-xs text-red-600 dark:bg-red-900/20 dark:text-red-400">
                    {crm.errorMessage}
                  </div>
                )}
              </div>

              <div className="mt-4 flex gap-2 border-t border-gray-100 pt-4 dark:border-gray-800">
                {crm.status === 'disconnected' && (
                  <Button
                    variant="primary"
                    size="sm"
                    className="flex-1"
                    loading={isMutating}
                    onClick={() => crmAction.mutate({ provider: crm.provider, action: 'connect' })}
                  >
                    <Link2 className="h-4 w-4" />
                    Connect
                  </Button>
                )}
                {crm.status === 'connected' && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    loading={isMutating}
                    onClick={() => crmAction.mutate({ provider: crm.provider, action: 'disconnect' })}
                  >
                    <Unlink className="h-4 w-4" />
                    Disconnect
                  </Button>
                )}
                {crm.status === 'error' && (
                  <Button
                    variant="primary"
                    size="sm"
                    className="flex-1"
                    loading={isMutating}
                    onClick={() => crmAction.mutate({ provider: crm.provider, action: 'retry' })}
                  >
                    <RefreshCw className="h-4 w-4" />
                    Retry
                  </Button>
                )}
                {crm.status === 'pending' && (
                  <div className="flex flex-1 items-center justify-center text-sm text-amber-600 dark:text-amber-400">
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    Connecting...
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </PageContainer>
  );
}

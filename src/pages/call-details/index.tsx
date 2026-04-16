import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { ArrowLeft, PhoneIncoming, PhoneOutgoing, Clock, Calendar, User, Monitor } from 'lucide-react';
import { useCallDetail } from '@/api/calls';
import { PageContainer } from '@/components/layout';
import { Card, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AudioPlayer } from '@/components/audio-player';
import { TranscriptViewer } from '@/components/transcript';
import { LoadingSkeleton, ErrorState } from '@/components/states';
import { formatDuration, formatPhoneNumber } from '@/lib/utils';

export default function CallDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: call, isLoading, isError, refetch } = useCallDetail(id!);
  const [currentTime, setCurrentTime] = useState(0);

  if (isLoading) return <PageContainer title="Call Details"><LoadingSkeleton rows={6} /></PageContainer>;
  if (isError || !call) {
    return (
      <PageContainer title="Call Details">
        <ErrorState
          title="Call not found"
          message="The call you're looking for doesn't exist or has been removed."
          onRetry={() => refetch()}
        />
      </PageContainer>
    );
  }

  const isInbound = call.direction === 'inbound';
  const DirectionIcon = isInbound ? PhoneIncoming : PhoneOutgoing;

  return (
    <PageContainer
      title="Call Details"
      actions={
        <Button variant="ghost" onClick={() => navigate('/calls')}>
          <ArrowLeft className="h-4 w-4" />
          Back to calls
        </Button>
      }
    >
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Call Overview */}
          <Card>
            <div className="flex items-start gap-4">
              <div className={`rounded-full p-3 ${isInbound ? 'bg-blue-100 dark:bg-blue-900/30' : 'bg-emerald-100 dark:bg-emerald-900/30'}`}>
                <DirectionIcon className={`h-6 w-6 ${isInbound ? 'text-blue-600 dark:text-blue-400' : 'text-emerald-600 dark:text-emerald-400'}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    {call.callerName} → {call.calleeName}
                  </h2>
                  <Badge variant={call.status === 'answered' ? 'success' : call.status === 'missed' ? 'error' : 'warning'}>
                    {call.status}
                  </Badge>
                </div>
                <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-500 dark:text-gray-400">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4" />
                    {format(new Date(call.startedAt), 'MMM d, yyyy h:mm a')}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4" />
                    {call.duration > 0 ? formatDuration(call.duration) : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {/* Recording */}
          <Card>
            <CardHeader title="Recording" />
            <div className="mt-4">
              <AudioPlayer src={call.recordingUrl} onTimeUpdate={setCurrentTime} />
            </div>
          </Card>

          {/* Transcript */}
          <Card>
            <CardHeader
              title="Transcript"
              description={call.transcript.length > 0 ? `${call.transcript.length} segments` : undefined}
            />
            <div className="mt-4 max-h-[500px] overflow-y-auto">
              <TranscriptViewer segments={call.transcript} currentTime={currentTime} />
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Participants */}
          <Card>
            <CardHeader title="Participants" />
            <div className="mt-4 space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30">
                  <User className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-900 dark:text-white">{call.callerName}</div>
                  <div className="text-xs text-gray-500">{formatPhoneNumber(call.callerNumber)}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
                  <User className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-900 dark:text-white">{call.calleeName}</div>
                  <div className="text-xs text-gray-500">{formatPhoneNumber(call.calleeNumber)}</div>
                </div>
              </div>
            </div>
          </Card>

          {/* Device & Metadata */}
          <Card>
            <CardHeader title="Details" />
            <dl className="mt-4 space-y-3">
              <div className="flex items-center justify-between">
                <dt className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                  <Monitor className="h-4 w-4" /> Device
                </dt>
                <dd className="text-sm font-medium text-gray-900 dark:text-white">{call.deviceId}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-sm text-gray-500 dark:text-gray-400">Direction</dt>
                <dd className="text-sm font-medium text-gray-900 dark:text-white capitalize">{call.direction}</dd>
              </div>
              {call.notes && (
                <div className="pt-3 border-t border-gray-100 dark:border-gray-800">
                  <dt className="text-sm text-gray-500 dark:text-gray-400 mb-1">Notes</dt>
                  <dd className="text-sm text-gray-700 dark:text-gray-300">{call.notes}</dd>
                </div>
              )}
              {call.crmProvider && (
                <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-800">
                  <dt className="text-sm text-gray-500 dark:text-gray-400">CRM Contact</dt>
                  <dd>
                    <Badge variant="info">{call.crmProvider}</Badge>
                  </dd>
                </div>
              )}
            </dl>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}

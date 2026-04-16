import { cn } from '@/lib/utils';
import { formatDuration } from '@/lib/utils';
import type { TranscriptSegment } from '@/types';

interface TranscriptViewerProps {
  segments: TranscriptSegment[];
  currentTime?: number;
  className?: string;
}

export function TranscriptViewer({ segments, currentTime = 0, className }: TranscriptViewerProps) {
  if (segments.length === 0) {
    return (
      <div className={cn('flex items-center justify-center rounded-lg bg-gray-50 p-8 text-sm text-gray-500 dark:bg-gray-800/50 dark:text-gray-400', className)}>
        No transcript available
      </div>
    );
  }

  return (
    <div className={cn('space-y-3', className)}>
      {segments.map((segment, i) => {
        const isActive = currentTime >= segment.startTime && currentTime < segment.endTime;
        const isAgent = segment.speaker === 'Agent';

        return (
          <div
            key={i}
            className={cn(
              'flex gap-3 rounded-lg p-3 transition-colors',
              isActive && 'bg-blue-50 dark:bg-blue-900/20',
            )}
          >
            <div className="shrink-0">
              <div
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold',
                  isAgent
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300'
                    : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
                )}
              >
                {segment.speaker[0]}
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  {segment.speaker}
                </span>
                <span className="text-xs text-gray-400 dark:text-gray-500">
                  {formatDuration(Math.floor(segment.startTime))}
                </span>
              </div>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                {segment.text}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

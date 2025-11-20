import { ReactNode } from 'react';
import { ArrowTrendingUpIcon } from '@heroicons/react/24/solid';
import { cn } from '../../utils/cn';

interface StatCardProps {
  title: string;
  value: string | number;
  icon?: ReactNode;
  diff?: string;
  helperText?: string;
  className?: string;
}

export function StatCard({ title, value, icon, diff, helperText, className }: StatCardProps) {
  return (
    <div className={cn('flex flex-col justify-between rounded-xl border border-gray-100 bg-white p-6 shadow-sm', className)}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-2 text-3xl font-semibold text-gray-900">{value}</p>
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
          {icon ?? <ArrowTrendingUpIcon className="h-6 w-6" />}
        </div>
      </div>
      {(diff || helperText) && (
        <div className="mt-4 flex items-center gap-2 text-sm">
          {diff && <span className="font-semibold text-emerald-600">{diff}</span>}
          {helperText && <span className="text-gray-500">{helperText}</span>}
        </div>
      )}
    </div>
  );
}

import { ReactNode } from 'react';
import { cn } from '../../utils/cn';

export interface DataTableColumn<T> {
  key: keyof T | string;
  header: string;
  align?: 'left' | 'center' | 'right';
  width?: string;
  render?: (row: T) => ReactNode;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  emptyState?: ReactNode;
  className?: string;
  getRowId?: (row: T, index: number) => string | number;
  onRowClick?: (row: T) => void;
}

export function DataTable<T>({
  columns,
  data,
  emptyState,
  className,
  getRowId,
  onRowClick,
}: DataTableProps<T>) {
  return (
    <div className={cn('overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm', className)}>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {columns.map((column) => (
                <th
                  key={String(column.key)}
                  scope="col"
                  style={{ width: column.width }}
                  className={cn(
                    'px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500',
                    column.align === 'center' && 'text-center',
                    column.align === 'right' && 'text-right',
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {data.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-6 py-10 text-center text-sm text-gray-500">
                  {emptyState ?? 'No records found.'}
                </td>
              </tr>
            )}
            {data.map((row, rowIndex) => {
              const rowKey = getRowId ? getRowId(row, rowIndex) : rowIndex;
              const clickable = typeof onRowClick === 'function';
              return (
                <tr
                  key={rowKey}
                  onClick={clickable ? () => onRowClick(row) : undefined}
                  className={cn(
                    'transition hover:bg-gray-50',
                    clickable && 'cursor-pointer',
                  )}
                >
                {columns.map((column) => (
                  <td
                    key={String(column.key)}
                    className={cn(
                      'whitespace-nowrap px-6 py-4 text-sm text-gray-700',
                      column.align === 'center' && 'text-center',
                      column.align === 'right' && 'text-right',
                    )}
                  >
                    {(
                      column.render
                        ? column.render(row)
                        : ((row as Record<string, unknown>)[column.key as string] ?? '--')
                    ) as ReactNode}
                  </td>
                ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

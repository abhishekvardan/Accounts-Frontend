import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FunnelIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { DataTable, DataTableColumn } from '../components/ui/DataTable';
import type { Account } from '../types';
import { useAccounts } from '../hooks/useAccounts';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { cn } from '../utils/cn';

const PAGE_SIZE = 10;

type TabFilterState = {
  department_id?: string;
  location_id?: string;
  status_id?: string;
  probability_min?: number;
};

export default function Accounts() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<TabFilterState>({});
  const debouncedSearch = useDebouncedValue(search, 400);

  const queryParams = useMemo(() => {
    const params: Record<string, string | number | undefined> = {
      page,
      page_size: PAGE_SIZE,
      department_id: filters.department_id,
      location_id: filters.location_id,
      status_id: filters.status_id,
      probability_min: filters.probability_min,
    };
    if (debouncedSearch.trim().length > 0) {
      params.search = debouncedSearch.trim();
    }
    return params;
  }, [page, filters, debouncedSearch]);

  const { data, isLoading, isFetching } = useAccounts(queryParams);

  const accounts = data?.data ?? [];
  const totalRecords = data?.total ?? 0;
  const totalPages = data ? Math.max(1, Math.ceil(totalRecords / (data.page_size || PAGE_SIZE))) : 1;

  const columns: DataTableColumn<Account>[] = [
    {
      key: 'name',
      header: 'Account',
      render: (account) => (
        <div>
          <p className="font-medium text-gray-900">{account.name}</p>
          <p className="text-sm text-gray-500">Code: {account.code}</p>
        </div>
      ),
    },
    {
      key: 'department_id',
      header: 'Department',
      render: (account) => account.department?.name ?? '—',
    },
    {
      key: 'location_id',
      header: 'Location',
      render: (account) => account.location?.name ?? '—',
    },
    {
      key: 'probability',
      header: 'Probability',
      render: (account) => (
        <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-600">
          {Math.round(account.probability)}%
        </span>
      ),
    },
    {
      key: 'projects',
      header: 'Projects',
      render: (account) => account.project_count ?? account.projects?.length ?? 0,
    },
    {
      key: 'contacts',
      header: 'Contacts',
      render: (account) => account.contact_count ?? account.contacts?.length ?? 0,
    },
  ];

  const handleFilterChange = (key: keyof TabFilterState, value: string) => {
    setPage(1);
    setFilters((prev) => ({
      ...prev,
      [key]: value || undefined,
    }));
  };

  const handleProbabilityChange = (value: string) => {
    setPage(1);
    setFilters((prev) => ({
      ...prev,
      probability_min: value ? Number(value) : undefined,
    }));
  };

  const resetFilters = () => {
    setFilters({});
    setPage(1);
  };

  const renderFilters = () => (
    <div className="grid gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm md:grid-cols-2 lg:grid-cols-4">
      <label className="flex flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">Department</span>
        <select
          className="rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          value={filters.department_id ?? ''}
          onChange={(event) => handleFilterChange('department_id', event.target.value)}
        >
          <option value="">All departments</option>
          {data?.filters.departments.map((department) => (
            <option key={department.value} value={department.value}>
              {department.label}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">Location</span>
        <select
          className="rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          value={filters.location_id ?? ''}
          onChange={(event) => handleFilterChange('location_id', event.target.value)}
        >
          <option value="">All locations</option>
          {data?.filters.locations.map((location) => (
            <option key={location.value} value={location.value}>
              {location.label}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">Status</span>
        <select
          className="rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          value={filters.status_id ?? ''}
          onChange={(event) => handleFilterChange('status_id', event.target.value)}
        >
          <option value="">All statuses</option>
          {data?.filters.statuses.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">Probability ≥ {filters.probability_min ?? 0}%</span>
        <input
          type="range"
          min={0}
          max={100}
          value={filters.probability_min ?? 0}
          onChange={(event) => handleProbabilityChange(event.target.value)}
          className="accent-indigo-600"
        />
      </label>
    </div>
  );

  const renderPagination = () => (
    <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-100 px-4 py-4 text-sm text-gray-500 sm:flex-row">
      <span>
        Showing <span className="font-medium text-gray-900">{accounts.length}</span> of{' '}
        <span className="font-medium text-gray-900">{totalRecords}</span> accounts
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setPage((prev) => Math.max(1, prev - 1))}
          disabled={page === 1}
          className={cn(
            'rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium transition',
            page === 1
              ? 'cursor-not-allowed bg-gray-50 text-gray-400'
              : 'text-gray-600 hover:border-indigo-500 hover:text-indigo-600',
          )}
        >
          Previous
        </button>
        <span className="font-medium text-gray-900">
          {page} / {totalPages}
        </span>
        <button
          type="button"
          onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
          disabled={page >= totalPages}
          className={cn(
            'rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium transition',
            page >= totalPages
              ? 'cursor-not-allowed bg-gray-50 text-gray-400'
              : 'text-gray-600 hover:border-indigo-500 hover:text-indigo-600',
          )}
        >
          Next
        </button>
      </div>
    </div>
  );

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">Accounts</h2>
          <p className="text-sm text-gray-500">Search, filter, and navigate to detailed client account records.</p>
        </div>
        <div className="flex flex-1 flex-wrap items-center gap-3 md:justify-end">
          <div className="relative w-full max-w-sm">
            <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search accounts or codes..."
              className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-10 pr-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:border-indigo-500 hover:text-indigo-600"
          >
            <FunnelIcon className="h-5 w-5" />
            Reset filters
          </button>
        </div>
      </div>

      {renderFilters()}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {isLoading ? (
          <div className="flex h-48 items-center justify-center text-sm text-gray-500">Loading accounts...</div>
        ) : (
          <DataTable
            data={accounts}
            columns={columns}
            emptyState={<span>No accounts found for the selected filters.</span>}
            onRowClick={(row) => navigate(`/accounts/${row.id}`)}
            getRowId={(row) => row.id}
          />
        )}
        {renderPagination()}
      </div>

      {isFetching && !isLoading && (
        <p className="text-sm text-gray-400">Refreshing data...</p>
      )}
    </section>
  );
}

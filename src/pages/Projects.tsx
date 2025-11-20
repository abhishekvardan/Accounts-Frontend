import { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { FunnelIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

import { DataTable, DataTableColumn } from '../components/ui/DataTable';
import type { ProjectListItem } from '../hooks/useProjects';
import { useProjects } from '../hooks/useProjects';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { formatCurrency, formatDateRange } from '../utils/format';
import { cn } from '../utils/cn';

const PAGE_SIZE = 10;
const CHART_COLORS = ['#4f46e5', '#06b6d4', '#f97316', '#22c55e', '#a855f7', '#ef4444'];

export default function Projects() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [billingFilter, setBillingFilter] = useState('');
  const [search, setSearch] = useState('');

  const debouncedSearch = useDebouncedValue(search, 400);

  const { data, isLoading, isFetching } = useProjects({
    page,
    page_size: PAGE_SIZE,
    status: statusFilter || undefined,
    billing_type: billingFilter || undefined,
    search: debouncedSearch || undefined,
  });

  const projects = data?.data ?? [];
  const totalRecords = data?.total ?? 0;
  const pageSize = data?.page_size ?? PAGE_SIZE;
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));

  const uniqueStatuses = useMemo(() => {
    const values = new Set<string>();
    projects.forEach((project) => {
      if (project.status) values.add(project.status);
    });
    return Array.from(values).sort();
  }, [projects]);

  const uniqueBilling = useMemo(() => {
    const values = new Set<string>();
    projects.forEach((project) => {
      if (project.billing_type) values.add(project.billing_type);
    });
    return Array.from(values).sort();
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (!debouncedSearch) return projects;
    const term = debouncedSearch.toLowerCase();
    return projects.filter(
      (project) =>
        project.project_name.toLowerCase().includes(term) ||
        project.project_code.toLowerCase().includes(term) ||
        (project.account_name ?? '').toLowerCase().includes(term),
    );
  }, [projects, debouncedSearch]);

  const statusChartData = useMemo(() => {
    const counts = filteredProjects.reduce<Record<string, number>>((acc, project) => {
      const key = project.status ?? 'Unknown';
      acc[key] = (acc[key] ?? 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [filteredProjects]);

  const billingChartData = useMemo(() => {
    const counts = filteredProjects.reduce<Record<string, number>>((acc, project) => {
      const key = project.billing_type ?? 'Unknown';
      acc[key] = (acc[key] ?? 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [filteredProjects]);

  const columns: DataTableColumn<ProjectListItem>[] = [
    {
      key: 'project_name',
      header: 'Project',
      render: (project) => (
        <div>
          <p className="font-medium text-gray-900">{project.project_name}</p>
          <p className="text-sm text-gray-500">#{project.project_code}</p>
        </div>
      ),
    },
    {
      key: 'account_name',
      header: 'Account',
      render: (project) => project.account_name ?? '—',
    },
    {
      key: 'status',
      header: 'Status',
      render: (project) => (
        <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-medium capitalize text-gray-600">
          {(project.status ?? 'Unknown').replace('_', ' ')}
        </span>
      ),
    },
    {
      key: 'start_date',
      header: 'Timeline',
      render: (project) => (
        <span className="text-sm text-gray-600">{formatDateRange(project.start_date ?? undefined, project.end_date ?? undefined)}</span>
      ),
    },
    {
      key: 'revenue_budget',
      header: 'Revenue Budget',
      render: (project) => <span className="text-sm font-semibold text-gray-900">{formatCurrency(project.revenue_budget)}</span>,
    },
    {
      key: 'billing_type',
      header: 'Billing Type',
      render: (project) => project.billing_type ?? '—',
    },
  ];

  const renderFilters = () => (
    <div className="grid gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm md:grid-cols-2 lg:grid-cols-4">
      <label className="flex flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">Status</span>
        <select
          className="rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          {uniqueStatuses.map((status) => (
            <option key={status} value={status}>
              {status.replace('_', ' ')}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">Billing Type</span>
        <select
          className="rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          value={billingFilter}
          onChange={(event) => {
            setBillingFilter(event.target.value);
            setPage(1);
          }}
        >
          <option value="">All billing types</option>
          {uniqueBilling.map((billing) => (
            <option key={billing} value={billing}>
              {billing.replace('_', ' ')}
            </option>
          ))}
        </select>
      </label>
      <div className="relative md:col-span-2">
        <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
        <input
          type="search"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder="Search projects, codes, or account names..."
          className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-10 pr-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
      </div>
      <button
        type="button"
        onClick={() => {
          setStatusFilter('');
          setBillingFilter('');
          setSearch('');
          setPage(1);
        }}
        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:border-indigo-500 hover:text-indigo-600"
      >
        <FunnelIcon className="h-5 w-5" />
        Reset filters
      </button>
    </div>
  );

  const renderPagination = () => (
    <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-100 px-4 py-4 text-sm text-gray-500 sm:flex-row">
      <span>
        Showing <span className="font-medium text-gray-900">{filteredProjects.length}</span> of{' '}
        <span className="font-medium text-gray-900">{totalRecords}</span> projects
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
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-1">
          <h2 className="text-lg font-semibold text-gray-900">Projects by Status</h2>
          <p className="text-sm text-gray-500">Monitor pipeline distribution across project lifecycle.</p>
          <div className="mt-6 h-64">
            {statusChartData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-gray-500">No data available</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} tickMargin={10} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                  <RechartsTooltip contentStyle={{ borderRadius: 12, borderColor: '#e5e7eb' }} />
                  <Bar dataKey="value" fill="#4f46e5" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-semibold text-gray-900">Billing Type Distribution</h2>
          <p className="text-sm text-gray-500">Understand how projects bill across engagement models.</p>
          <div className="mt-6 h-64">
            {billingChartData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-gray-500">No data available</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={billingChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={70} paddingAngle={4}>
                    {billingChartData.map((entry, index) => (
                      <Cell key={entry.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ borderRadius: 12, borderColor: '#e5e7eb' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {renderFilters()}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {isLoading ? (
          <div className="flex h-48 items-center justify-center text-sm text-gray-500">Loading projects...</div>
        ) : (
          <DataTable
            data={filteredProjects}
            columns={columns}
            emptyState={<span>No projects found for the selected filters.</span>}
            getRowId={(project) => project.id}
          />
        )}
        {renderPagination()}
      </div>

      {isFetching && !isLoading && <p className="text-sm text-gray-400">Refreshing data...</p>}
    </section>
  );
}

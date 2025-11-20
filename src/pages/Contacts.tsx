import { useMemo, useState } from 'react';
import { MagnifyingGlassIcon, FunnelIcon } from '@heroicons/react/24/outline';

import { DataTable, DataTableColumn } from '../components/ui/DataTable';
import type { ContactListItem } from '../hooks/useContacts';
import { useContacts } from '../hooks/useContacts';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { cn } from '../utils/cn';

const PAGE_SIZE = 10;

export default function Contacts() {
  const [page, setPage] = useState(1);
  const [accountFilter, setAccountFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [search, setSearch] = useState('');

  const debouncedSearch = useDebouncedValue(search, 400);

  const { data, isLoading, isFetching } = useContacts({
    page,
    page_size: PAGE_SIZE,
    account_id: accountFilter || undefined,
    department_id: departmentFilter || undefined,
    search: debouncedSearch || undefined,
  });

  const contacts = data?.data ?? [];
  const totalRecords = data?.total ?? 0;
  const pageSize = data?.page_size ?? PAGE_SIZE;
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));

  const accountsOptions = useMemo(() => {
    const map = new Map<string, string>();
    contacts.forEach((contact) => {
      if (contact.account_id && contact.account_name) {
        map.set(contact.account_id, contact.account_name);
      }
    });
    return Array.from(map.entries()).map(([value, label]) => ({ value, label }));
  }, [contacts]);

  const departmentsOptions = useMemo(() => {
    const map = new Map<string, string>();
    contacts.forEach((contact) => {
      if (contact.department_name && contact.department_name !== '—') {
        map.set(contact.department_name, contact.department_name);
      }
    });
    return Array.from(map.entries()).map(([value]) => ({ value, label: value }));
  }, [contacts]);

  const columns: DataTableColumn<ContactListItem>[] = [
    {
      key: 'name',
      header: 'Contact',
      render: (contact) => (
        <div>
          <p className="font-medium text-gray-900">{contact.name}</p>
          <p className="text-sm text-gray-500">{contact.email}</p>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (contact) => contact.phone ?? '—',
    },
    {
      key: 'account_name',
      header: 'Account',
      render: (contact) => contact.account_name ?? '—',
    },
    {
      key: 'department_name',
      header: 'Department',
      render: (contact) => contact.department_name ?? '—',
    },
  ];

  const resetFilters = () => {
    setAccountFilter('');
    setDepartmentFilter('');
    setSearch('');
    setPage(1);
  };

  const renderFilters = () => (
    <div className="grid gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm md:grid-cols-2 lg:grid-cols-4">
      <label className="flex flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">Account</span>
        <select
          className="rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          value={accountFilter}
          onChange={(event) => {
            setAccountFilter(event.target.value);
            setPage(1);
          }}
        >
          <option value="">All accounts</option>
          {accountsOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">Department</span>
        <select
          className="rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          value={departmentFilter}
          onChange={(event) => {
            setDepartmentFilter(event.target.value);
            setPage(1);
          }}
        >
          <option value="">All departments</option>
          {departmentsOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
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
          placeholder="Search contacts, emails, or accounts..."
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
  );

  const renderPagination = () => (
    <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-100 px-4 py-4 text-sm text-gray-500 sm:flex-row">
      <span>
        Showing <span className="font-medium text-gray-900">{contacts.length}</span> of{' '}
        <span className="font-medium text-gray-900">{totalRecords}</span> contacts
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
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-semibold text-gray-900">Contacts</h2>
        <p className="text-sm text-gray-500">Manage key stakeholders and connect them with their respective accounts.</p>
      </div>

      {renderFilters()}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {isLoading ? (
          <div className="flex h-48 items-center justify-center text-sm text-gray-500">Loading contacts...</div>
        ) : (
          <DataTable
            data={contacts}
            columns={columns}
            emptyState={<span>No contacts found for the selected filters.</span>}
            getRowId={(contact) => contact.id}
          />
        )}
        {renderPagination()}
      </div>

      {isFetching && !isLoading && <p className="text-sm text-gray-400">Refreshing data...</p>}
    </section>
  );
}

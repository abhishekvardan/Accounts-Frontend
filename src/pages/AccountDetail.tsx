import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
  Tooltip as RechartsTooltip,
} from 'recharts';
import { Tab } from '@headlessui/react';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { DataTable, DataTableColumn } from '../components/ui/DataTable';
import type { AccountDetail as AccountDetailType, Contact, Project } from '../types';
import { useAccountContacts, useAccountDetail, useAccountProjects } from '../hooks/useAccounts';
import { formatCurrency, formatDateRange } from '../utils/format';
import { cn } from '../utils/cn';

const statusStyles: Record<string, string> = {
  active: 'bg-emerald-50 text-emerald-600',
  prospect: 'bg-indigo-50 text-indigo-600',
  'at risk': 'bg-amber-50 text-amber-600',
  default: 'bg-gray-100 text-gray-600',
};

const accountTabs = ['Overview', 'Projects', 'Contacts', 'Billing Address'] as const;

type AccountTab = (typeof accountTabs)[number];

export default function AccountDetail() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [selectedTabIndex, setSelectedTabIndex] = useState(0);

  const { data: accountDetail, isLoading } = useAccountDetail(id);
  const { data: accountProjects } = useAccountProjects(id, {
    enabled: selectedTabIndex === 1,
  });
  const { data: accountContacts } = useAccountContacts(id, {
    enabled: selectedTabIndex === 2,
  });

  const probability = accountDetail?.probability ?? 0;
  const statusName = accountDetail?.status?.name ?? 'Unknown';
  const statusClass = statusStyles[statusName.toLowerCase()] ?? statusStyles.default;

  const projects: Project[] = accountProjects ?? accountDetail?.projects ?? [];
  const contacts: Contact[] = accountContacts ?? accountDetail?.contacts ?? [];

  const projectColumns: DataTableColumn<Project>[] = [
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
      key: 'status',
      header: 'Status',
      render: (project) => (
        <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 capitalize">
          {project.status.replace('_', ' ')}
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
      render: (project) => <span className="text-sm font-medium text-gray-900">{formatCurrency(project.revenue_budget)}</span>,
    },
    {
      key: 'billing_type',
      header: 'Billing Type',
      render: (project) => project.billing_type ?? '—',
    },
    {
      key: 'project_manager',
      header: 'Project Manager',
      render: (project) => project.project_manager ?? '—',
    },
  ];

  const contactColumns: DataTableColumn<Contact>[] = [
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
  ];

  const gaugeData = useMemo(
    () => [
      {
        name: 'Probability',
        value: probability,
        fill: '#4f46e5',
      },
    ],
    [probability],
  );

  if (isLoading || !accountDetail) {
    return <div className="flex h-64 items-center justify-center text-sm text-gray-500">Loading account details...</div>;
  }

  const renderOverview = (detail: AccountDetailType) => (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader className="flex items-start justify-between">
          <div>
            <CardTitle className="text-xl font-semibold text-gray-900">{detail.name}</CardTitle>
            <p className="text-sm text-gray-500">Account code: {detail.code}</p>
          </div>
          <span className={cn('inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold', statusClass)}>
            {statusName}
          </span>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Account Partner</p>
              <p className="mt-1 text-sm text-gray-900">{detail.account_partner ?? '—'}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Delivery Partner</p>
              <p className="mt-1 text-sm text-gray-900">{detail.delivery_partner ?? '—'}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Department</p>
              <p className="mt-1 text-sm text-gray-900">{detail.department?.name ?? '—'}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Location</p>
              <p className="mt-1 text-sm text-gray-900">{detail.location?.name ?? '—'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Probability</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center gap-4">
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart
                innerRadius="60%"
                outerRadius="100%"
                data={gaugeData}
                startAngle={180}
                endAngle={0}
              >
                <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                <RadialBar background dataKey="value" cornerRadius={15} />
                <RechartsTooltip
                  formatter={(value: number) => [`${value}%`, 'Probability']}
                  contentStyle={{ borderRadius: 12, borderColor: '#e5e7eb' }}
                />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-3xl font-semibold text-gray-900">{Math.round(probability)}%</p>
          <p className="text-sm text-gray-500">Likelihood of conversion based on current pipeline</p>
        </CardContent>
      </Card>
    </div>
  );

  const renderBilling = (detail: AccountDetailType) => (
    <Card>
      <CardHeader>
        <CardTitle>Billing Address</CardTitle>
      </CardHeader>
      <CardContent>
        {detail.billing_address ? (
          <div className="space-y-2 text-sm text-gray-600">
            <p className="font-medium text-gray-900">{detail.billing_address.address_line1}</p>
            {detail.billing_address.address_line2 && <p>{detail.billing_address.address_line2}</p>}
            <p>
              {detail.billing_address.city}
              {detail.billing_address.state ? `, ${detail.billing_address.state}` : ''}
              {' '}
              {detail.billing_address.zip_code ?? ''}
            </p>
            <p className="uppercase tracking-wide text-gray-500">{detail.billing_address.country_code}</p>
          </div>
        ) : (
          <p className="text-sm text-gray-500">No billing address on file.</p>
        )}
      </CardContent>
    </Card>
  );

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:border-indigo-500 hover:text-indigo-600"
        >
          <ArrowLeftIcon className="h-5 w-5" />
          Back
        </button>
        <h2 className="text-2xl font-semibold text-gray-900">Account Details</h2>
      </div>

      <Tab.Group onChange={setSelectedTabIndex} selectedIndex={selectedTabIndex}>
        <Tab.List className="flex flex-wrap gap-2 rounded-xl border border-gray-200 bg-white p-1 shadow-sm">
          {accountTabs.map((tab) => (
            <Tab
              key={tab}
              className={({ selected }) =>
                cn(
                  'flex-1 rounded-lg px-4 py-2 text-sm font-medium transition sm:flex-none',
                  selected
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-gray-600 hover:bg-gray-100',
                )
              }
            >
              {tab}
            </Tab>
          ))}
        </Tab.List>
        <Tab.Panels className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <Tab.Panel>{renderOverview(accountDetail)}</Tab.Panel>
          <Tab.Panel>
            <DataTable
              data={projects}
              columns={projectColumns}
              emptyState={<span>No projects available for this account.</span>}
              getRowId={(project) => project.id}
            />
          </Tab.Panel>
          <Tab.Panel>
            <DataTable
              data={contacts}
              columns={contactColumns}
              emptyState={<span>No contacts available for this account.</span>}
              getRowId={(contact) => contact.id}
            />
          </Tab.Panel>
          <Tab.Panel>{renderBilling(accountDetail)}</Tab.Panel>
        </Tab.Panels>
      </Tab.Group>
    </section>
  );
}

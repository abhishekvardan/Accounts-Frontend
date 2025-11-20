import { useMemo } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip as RechartsTooltip,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Bar,
  LineChart,
  Line,
} from 'recharts';
import { StatCard } from '../components/ui/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { useDashboardCharts, useDashboardStats } from '../hooks/useDashboard';

const CHART_COLORS = ['#4f46e5', '#06b6d4', '#f97316', '#22c55e', '#a855f7', '#ef4444'];

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: charts, isLoading: chartsLoading } = useDashboardCharts();

  const pieData = useMemo(() => charts?.accountsPerDepartment ?? [], [charts]);
  const barData = useMemo(() => charts?.projectsPerAccount ?? [], [charts]);
  const lineData = useMemo(() => charts?.probabilityTrend ?? [], [charts]);

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Accounts"
          value={statsLoading ? '...' : stats?.totalAccounts ?? 0}
          helperText="Across all departments"
        />
        <StatCard
          title="Total Projects"
          value={statsLoading ? '...' : stats?.totalProjects ?? 0}
          helperText="Active and completed"
        />
        <StatCard
          title="Active Projects"
          value={statsLoading ? '...' : stats?.activeProjects ?? 0}
          helperText="Currently in progress"
        />
        <StatCard
          title="Total Contacts"
          value={statsLoading ? '...' : stats?.totalContacts ?? 0}
          helperText="Client stakeholders"
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Accounts per Department</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {chartsLoading ? (
              <div className="flex h-full items-center justify-center text-sm text-gray-500">Loading chart...</div>
            ) : pieData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-gray-500">No department data available</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData as any}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    innerRadius={60}
                    paddingAngle={4}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={entry.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip
                    formatter={(value: number, name: string) => [`${value} accounts`, name]}
                    contentStyle={{ borderRadius: 12, borderColor: '#e5e7eb' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Projects per Account</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {chartsLoading ? (
              <div className="flex h-full items-center justify-center text-sm text-gray-500">Loading chart...</div>
            ) : barData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-gray-500">No project data available</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData as any}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} tickMargin={10} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                  <RechartsTooltip contentStyle={{ borderRadius: 12, borderColor: '#e5e7eb' }} />
                  <Bar dataKey="value" fill="#4f46e5" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </section>

      <section>
        <Card>
          <CardHeader>
            <CardTitle>Account Probability Trend</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            {chartsLoading ? (
              <div className="flex h-full items-center justify-center text-sm text-gray-500">Loading chart...</div>
            ) : lineData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-gray-500">No probability trend data</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lineData as any}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={10} />
                  <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}%`} />
                  <RechartsTooltip
                    formatter={(value: number) => [`${value}%`, 'Probability']}
                    contentStyle={{ borderRadius: 12, borderColor: '#e5e7eb' }}
                  />
                  <Line type="monotone" dataKey="probability" stroke="#06b6d4" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

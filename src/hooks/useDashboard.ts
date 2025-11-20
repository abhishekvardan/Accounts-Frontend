import { useQuery } from '@tanstack/react-query';
import { api, endpoints } from '../api/axios';
import type { DashboardStats, DashboardCharts } from '../types';

export const useDashboardStats = () =>
  useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: async () => {
      const { data } = await api.get<DashboardStats>(endpoints.dashboard.stats);
      return data;
    },
  });

export const useDashboardCharts = () =>
  useQuery({
    queryKey: ['dashboard', 'charts'],
    queryFn: async () => {
      const [departmentRes, projectRes, probabilityRes] = await Promise.all([
        api.get(endpoints.dashboard.departmentDistribution),
        api.get(endpoints.dashboard.projectByAccount),
        api.get(endpoints.dashboard.probabilityTrend),
      ]);
      const charts: DashboardCharts = {
        accountsPerDepartment: departmentRes.data,
        projectsPerAccount: projectRes.data,
        probabilityTrend: probabilityRes.data,
      };
      return charts;
    },
  });

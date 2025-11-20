import axios, {
  AxiosError,
  AxiosInstance,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';

const baseURL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

export const api: AxiosInstance = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Placeholder for attaching auth headers if needed later
    return config;
  },
  (error: AxiosError) => Promise.reject(error),
);

api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    if (error.response) {
      console.error('API Error:', error.response.status, error.response.data);
    } else if (error.request) {
      console.error('API Error: No response received', error.request);
    } else {
      console.error('API Error:', error.message);
    }
    return Promise.reject(error);
  },
);

export const endpoints = {
  accounts: {
    list: '/accounts',
    detail: (id: string) => `/accounts/${id}`,
    projects: (id: string) => `/accounts/${id}/projects`,
    contacts: (id: string) => `/accounts/${id}/contacts`,
  },
  projects: {
    list: '/projects',
  },
  contacts: {
    list: '/contacts',
  },
  dashboard: {
    stats: '/dashboard/stats',
    departmentDistribution: '/dashboard/department-distribution',
    projectByAccount: '/dashboard/project-by-account',
    probabilityTrend: '/dashboard/probability-trend',
  },
} as const;

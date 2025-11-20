import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api, endpoints } from '../api/axios';
import type {
  Account,
  AccountDetail,
  AccountListResponse,
  Contact,
  PaginatedQueryParams,
  Project,
} from '../types';

type AccountsQueryParams = PaginatedQueryParams & {
  department_id?: string;
  location_id?: string;
  status_id?: string;
  probability_min?: number;
};

const fetchAccounts = async (params: AccountsQueryParams) => {
  const { data } = await api.get<AccountListResponse>(endpoints.accounts.list, { params });
  return data;
};

export const useAccounts = (
  params: AccountsQueryParams,
) =>
  useQuery<AccountListResponse>({
    queryKey: ['accounts', params],
    queryFn: () => fetchAccounts(params),
    placeholderData: keepPreviousData,
  });

export const useAccountDetail = (accountId: string | undefined) =>
  useQuery<AccountDetail>({
    queryKey: ['account', accountId],
    queryFn: async () => {
      const { data } = await api.get<AccountDetail>(
        endpoints.accounts.detail(accountId as string),
      );
      return data;
    },
    enabled: Boolean(accountId),
  });

export const useAccountProjects = (
  accountId: string | undefined,
  options?: { enabled?: boolean },
) =>
  useQuery<Project[]>({
    queryKey: ['account-projects', accountId],
    queryFn: async () => {
      const { data } = await api.get<Project[]>(
        endpoints.accounts.projects(accountId as string),
      );
      return data;
    },
    enabled: Boolean(accountId) && (options?.enabled ?? true),
  });

export const useAccountContacts = (
  accountId: string | undefined,
  options?: { enabled?: boolean },
) =>
  useQuery<Contact[]>({
    queryKey: ['account-contacts', accountId],
    queryFn: async () => {
      const { data } = await api.get<Contact[]>(
        endpoints.accounts.contacts(accountId as string),
      );
      return data;
    },
    enabled: Boolean(accountId) && (options?.enabled ?? true),
  });

export type { AccountsQueryParams };

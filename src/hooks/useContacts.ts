import { keepPreviousData, useQuery, UseQueryOptions } from '@tanstack/react-query';
import { api, endpoints } from '../api/axios';
import type { ContactListItem, ContactListResponse, PaginatedQueryParams } from '../types';

type ContactsQueryParams = PaginatedQueryParams & {
  account_id?: string;
  department_id?: string;
};

const fetchContacts = async (params: ContactsQueryParams) => {
  const { data } = await api.get<ContactListResponse>(endpoints.contacts.list, { params });
  return data;
};

export const useContacts = (
  params: ContactsQueryParams,
  options?: UseQueryOptions<ContactListResponse, Error>,
) =>
  useQuery({
    queryKey: ['contacts', params],
    queryFn: () => fetchContacts(params),
    placeholderData: keepPreviousData,
    ...options,
  });

export type { ContactsQueryParams, ContactListItem };

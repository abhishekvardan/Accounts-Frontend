import { keepPreviousData, useQuery, UseQueryOptions } from '@tanstack/react-query';
import { api, endpoints } from '../api/axios';
import type { PaginatedQueryParams, ProjectListItem, ProjectListResponse } from '../types';

type ProjectsQueryParams = PaginatedQueryParams & {
  status?: string;
  billing_type?: string;
  account_id?: string;
};

const fetchProjects = async (params: ProjectsQueryParams) => {
  const { data } = await api.get<ProjectListResponse>(endpoints.projects.list, { params });
  return data;
};

export const useProjects = (
  params: ProjectsQueryParams,
  options?: UseQueryOptions<ProjectListResponse, Error>,
) =>
  useQuery({
    queryKey: ['projects', params],
    queryFn: () => fetchProjects(params),
    placeholderData: keepPreviousData,
    ...options,
  });

export type { ProjectsQueryParams, ProjectListItem };

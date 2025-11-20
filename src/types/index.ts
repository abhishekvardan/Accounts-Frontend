export interface Department {
  id: string;
  name: string;
}

export interface Unit {
  id: string;
  name: string;
}

export interface Vertical {
  id: string;
  name: string;
}

export interface Location {
  id: string;
  name: string;
}

export interface Status {
  id: string;
  name: string;
}

export interface Address {
  account_id: string;
  address_line1: string;
  address_line2?: string;
  country_code: string;
  city: string;
  state?: string;
  zip_code?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Project {
  id: string;
  project_name: string;
  project_code: string;
  status: string;
  start_date?: string | null;
  end_date?: string | null;
  revenue_budget: number;
  billing_type?: string | null;
  probability: number;
  project_manager?: string | null;
  account_id: string;
  created_at?: string;
  updated_at?: string;
}

export interface ProjectListItem extends Project {
  account_name?: string;
}

export interface Contact {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  account_id: string;
  created_at?: string;
  updated_at?: string;
}

export interface ContactListItem extends Contact {
  account_name?: string;
  department_name?: string;
}

export interface Account {
  id: string;
  name: string;
  code: string;
  probability: number;
  account_partner?: string | null;
  delivery_partner?: string | null;
  department_id?: string | null;
  unit_id?: string | null;
  vertical_id?: string | null;
  location_id?: string | null;
  status_id?: string | null;
  department?: Department | null;
  unit?: Unit | null;
  vertical?: Vertical | null;
  location?: Location | null;
  status?: Status | null;
  billing_address?: Address | null;
  project_count?: number;
  contact_count?: number;
  projects?: Project[];
  contacts?: Contact[];
  created_at?: string;
  updated_at?: string;
}

export interface AccountDetail extends Account {
  projects: Project[];
  contacts: Contact[];
}

export interface FilterOption {
  label: string;
  value: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface AccountListResponse extends PaginatedResponse<Account> {
  filters: {
    departments: FilterOption[];
    locations: FilterOption[];
    statuses: FilterOption[];
  };
}

export interface ProjectListResponse extends PaginatedResponse<ProjectListItem> {}

export interface ContactListResponse extends PaginatedResponse<ContactListItem> {}

export interface PaginatedQueryParams {
  page?: number;
  page_size?: number;
  search?: string;
  [key: string]: string | number | undefined;
}

export interface ApiError {
  detail: string;
}

export interface DashboardStats {
  totalAccounts: number;
  totalProjects: number;
  totalContacts: number;
  activeProjects: number;
}

export interface ChartDatum {
  name: string;
  value: number;
}

export interface ProbabilityDatum {
  date: string;
  probability: number;
}

export interface DashboardCharts {
  accountsPerDepartment: ChartDatum[];
  projectsPerAccount: ChartDatum[];
  probabilityTrend: ProbabilityDatum[];
}

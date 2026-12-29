import "server-only";

export type AdminUserRole = "admin" | "user";

export interface AdminUserItem {
  id: string;
  username: string | null;
  email: string | null;
  role: AdminUserRole;
  isActive: boolean;
}

export interface ListAdminUsersParams {
  page: number;
  limit: number;
  search?: string;
}

export interface ListAdminUsersResult {
  users: AdminUserItem[];
  pagination: {
    total: number | null;
    pages: number;
    currentPage: number;
    limit: number;
  };
}

export interface CreateAdminUserInput {
  email: string;
  password: string;
  username: string;
  role: AdminUserRole;
  isActive: boolean;
}

export interface UpdateAdminUserInput {
  username?: string;
  email?: string;
  role?: AdminUserRole;
  isActive?: boolean;
}

export interface AdminUsersRepo {
  list(params: ListAdminUsersParams): Promise<ListAdminUsersResult>;
  create(input: CreateAdminUserInput): Promise<AdminUserItem>;
  update(id: string, input: UpdateAdminUserInput): Promise<void>;
  delete(id: string): Promise<void>;
}
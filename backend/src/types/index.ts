export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ProductFilters {
  category?: string;
  country?: string;
  minPrice?: number;
  maxPrice?: number;
  isOrganic?: boolean;
  search?: string;
  page: number;
  limit: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

export interface OrderFilters {
  status?: string;
  page: number;
  limit: number;
}

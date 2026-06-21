

export interface ApiResponse<T> {
  data: T;
  meta?: Record<string, unknown>;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}


export interface ApiError {
  
  code: string;
  
  message: string;
  
  status?: number;
  
  fieldErrors?: Record<string, string>;
}

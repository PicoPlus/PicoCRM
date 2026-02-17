export interface ApiResponse<T> {
  data: T;
  meta?: {
    requestId?: string;
  };
}

export interface ErrorResponse {
  error: string;
  details?: string;
}

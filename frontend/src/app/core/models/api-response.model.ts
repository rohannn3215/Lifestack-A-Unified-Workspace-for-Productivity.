export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string | null;
  timestamp: string;
}

export interface HealthPayload {
  status: string;
  service: string;
  timestamp: string;
}

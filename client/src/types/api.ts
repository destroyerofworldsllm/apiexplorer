export interface ApiEndpoint {
  name: string;
  path: string;
  method: string;
  icon: string;
  description?: string;
}

export interface ApiExecutionResponse {
  success: boolean;
  statusCode: number;
  statusText?: string;
  data: any;
  headers: Record<string, string>;
  responseTime: number;
  url: string;
  error?: string;
  method?: string;
}

export interface CategoryInfo {
  id: string;
  name: string;
  icon: string;
  count: number;
}

import { apiRequest } from "./queryClient";
import { ExecuteApiRequest } from "@shared/schema";

export const apiClient = {
  async executeApi(request: ExecuteApiRequest) {
    const response = await apiRequest("POST", "/api/execute", request);
    return response.json();
  },

  async getApiConfigurations() {
    const response = await apiRequest("GET", "/api/configurations");
    return response.json();
  },

  async getApiConfiguration(id: string) {
    const response = await apiRequest("GET", `/api/configurations/${id}`);
    return response.json();
  },

  async createApiConfiguration(config: any) {
    const response = await apiRequest("POST", "/api/configurations", config);
    return response.json();
  },

  async updateApiConfiguration(id: string, config: any) {
    const response = await apiRequest("PUT", `/api/configurations/${id}`, config);
    return response.json();
  },

  async getApiResponses(apiId: string) {
    const response = await apiRequest("GET", `/api/responses/${apiId}`);
    return response.json();
  },
};

import { type ApiConfiguration, type InsertApiConfiguration, type ApiResponse, type InsertApiResponse } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // API Configuration methods
  getApiConfigurations(): Promise<ApiConfiguration[]>;
  getApiConfiguration(id: string): Promise<ApiConfiguration | undefined>;
  createApiConfiguration(config: InsertApiConfiguration): Promise<ApiConfiguration>;
  updateApiConfiguration(id: string, config: Partial<InsertApiConfiguration>): Promise<ApiConfiguration | undefined>;
  deleteApiConfiguration(id: string): Promise<boolean>;
  
  // API Response methods
  getApiResponses(apiId: string): Promise<ApiResponse[]>;
  createApiResponse(response: InsertApiResponse): Promise<ApiResponse>;
  getRecentResponse(apiId: string, endpoint: string): Promise<ApiResponse | undefined>;
}

export class MemStorage implements IStorage {
  private apiConfigurations: Map<string, ApiConfiguration>;
  private apiResponses: Map<string, ApiResponse>;

  constructor() {
    this.apiConfigurations = new Map();
    this.apiResponses = new Map();
    this.seedData();
  }

  private seedData() {
    // GitHub API
    const githubId = randomUUID();
    const githubConfig: ApiConfiguration = {
      id: githubId,
      name: "GitHub API",
      baseUrl: "https://api.github.com",
      description: "Access GitHub repositories, users, issues, and more through the official REST API",
      category: "development",
      icon: "fab fa-github",
      rating: 5,
      authType: "none", // Can be configured later
      authConfig: {},
      customHeaders: {},
      endpoints: [
        { name: "Get User", path: "/user", method: "GET", icon: "fas fa-user" },
        { name: "List Repos", path: "/user/repos", method: "GET", icon: "fas fa-folder" },
        { name: "Search Repositories", path: "/search/repositories?q=javascript", method: "GET", icon: "fas fa-search" },
      ],
      isPublic: true,
      requiresAuth: false,
      rateLimited: true,
      createdAt: new Date(),
    };

    // OpenWeather API
    const weatherId = randomUUID();
    const weatherConfig: ApiConfiguration = {
      id: weatherId,
      name: "OpenWeather API",
      baseUrl: "https://api.openweathermap.org/data/2.5",
      description: "Get current weather, forecasts, and historical weather data for any location",
      category: "weather",
      icon: "fas fa-cloud-sun",
      rating: 5,
      authType: "api_key",
      authConfig: { headerName: "appid", apiKey: process.env.OPENWEATHER_API_KEY || "" },
      customHeaders: {},
      endpoints: [
        { name: "Current Weather", path: "/weather?q=London", method: "GET", icon: "fas fa-sun" },
        { name: "5-Day Forecast", path: "/forecast?q=London", method: "GET", icon: "fas fa-calendar" },
      ],
      isPublic: false,
      requiresAuth: true,
      rateLimited: true,
      createdAt: new Date(),
    };

    // Austin Open Data Portal API
    const austinId = randomUUID();
    const austinConfig: ApiConfiguration = {
      id: austinId,
      name: "Austin Open Data Portal",
      baseUrl: "https://data.austintexas.gov/resource",
      description: "Access Austin's open government datasets including crime data, 311 requests, permits, and city services",
      category: "government",
      icon: "fas fa-city",
      rating: 5,
      authType: "none",
      authConfig: null,
      customHeaders: null,
      endpoints: [
        { name: "Crime Reports", path: "/fdj4-gpfu.json?$limit=100", method: "GET", icon: "fas fa-shield-alt" },
        { name: "311 Service Requests", path: "/xwdj-i9he.json?$limit=100", method: "GET", icon: "fas fa-phone" },
        { name: "Building Permits", path: "/3syk-w9eu.json?$limit=100", method: "GET", icon: "fas fa-building" },
        { name: "City Budget", path: "/6mmi-hmc5.json?$limit=100", method: "GET", icon: "fas fa-dollar-sign" },
      ],
      isPublic: true,
      requiresAuth: false,
      rateLimited: true,
      createdAt: new Date(),
    };

    // JSONPlaceholder API
    const jsonPlaceholderId = randomUUID();
    const jsonPlaceholderConfig: ApiConfiguration = {
      id: jsonPlaceholderId,
      name: "JSONPlaceholder",
      baseUrl: "https://jsonplaceholder.typicode.com",
      description: "Free fake REST API for testing and prototyping with realistic data",
      category: "development",
      icon: "fas fa-database",
      rating: 5,
      authType: "none",
      authConfig: {},
      customHeaders: {},
      endpoints: [
        { name: "Get Posts", path: "/posts", method: "GET", icon: "fas fa-file-alt" },
        { name: "Get Users", path: "/users", method: "GET", icon: "fas fa-users" },
        { name: "Get Comments", path: "/comments", method: "GET", icon: "fas fa-comments" },
        { name: "Get Post", path: "/posts/1", method: "GET", icon: "fas fa-file" },
      ],
      isPublic: true,
      requiresAuth: false,
      rateLimited: false,
      createdAt: new Date(),
    };

    this.apiConfigurations.set(austinId, austinConfig);
    this.apiConfigurations.set(githubId, githubConfig);
    this.apiConfigurations.set(weatherId, weatherConfig);
    this.apiConfigurations.set(jsonPlaceholderId, jsonPlaceholderConfig);
  }

  async getApiConfigurations(): Promise<ApiConfiguration[]> {
    return Array.from(this.apiConfigurations.values());
  }

  async getApiConfiguration(id: string): Promise<ApiConfiguration | undefined> {
    return this.apiConfigurations.get(id);
  }

  async createApiConfiguration(config: InsertApiConfiguration): Promise<ApiConfiguration> {
    const id = randomUUID();
    const apiConfig: ApiConfiguration = {
      id,
      name: config.name,
      baseUrl: config.baseUrl,
      description: config.description || null,
      category: config.category,
      icon: config.icon,
      rating: config.rating || null,
      authType: config.authType || "none",
      authConfig: (config.authConfig as any) || null,
      customHeaders: (config.customHeaders as any) || null,
      endpoints: config.endpoints as any,
      isPublic: config.isPublic ?? true,
      requiresAuth: config.requiresAuth ?? false,
      rateLimited: config.rateLimited ?? false,
      createdAt: new Date(),
    };
    this.apiConfigurations.set(id, apiConfig);
    return apiConfig;
  }

  async updateApiConfiguration(id: string, config: Partial<InsertApiConfiguration>): Promise<ApiConfiguration | undefined> {
    const existing = this.apiConfigurations.get(id);
    if (!existing) return undefined;

    const updated: ApiConfiguration = {
      id: existing.id,
      name: config.name || existing.name,
      baseUrl: config.baseUrl || existing.baseUrl,
      description: config.description !== undefined ? config.description : existing.description,
      category: config.category || existing.category,
      icon: config.icon || existing.icon,
      rating: config.rating !== undefined ? config.rating : existing.rating,
      authType: config.authType || existing.authType,
      authConfig: (config.authConfig as any) || existing.authConfig,
      customHeaders: (config.customHeaders as any) || existing.customHeaders,
      endpoints: (config.endpoints as any) || existing.endpoints,
      isPublic: config.isPublic !== undefined ? config.isPublic : existing.isPublic,
      requiresAuth: config.requiresAuth !== undefined ? config.requiresAuth : existing.requiresAuth,
      rateLimited: config.rateLimited !== undefined ? config.rateLimited : existing.rateLimited,
      createdAt: existing.createdAt,
    };
    this.apiConfigurations.set(id, updated);
    return updated;
  }

  async deleteApiConfiguration(id: string): Promise<boolean> {
    return this.apiConfigurations.delete(id);
  }

  async getApiResponses(apiId: string): Promise<ApiResponse[]> {
    return Array.from(this.apiResponses.values()).filter(response => response.apiId === apiId);
  }

  async createApiResponse(response: InsertApiResponse): Promise<ApiResponse> {
    const id = randomUUID();
    const apiResponse: ApiResponse = {
      ...response,
      id,
      createdAt: new Date(),
      apiId: response.apiId || null,
      responseData: response.responseData || null,
      responseHeaders: response.responseHeaders || null,
      responseTime: response.responseTime || null,
    };
    this.apiResponses.set(id, apiResponse);
    return apiResponse;
  }

  async getRecentResponse(apiId: string, endpoint: string): Promise<ApiResponse | undefined> {
    const responses = Array.from(this.apiResponses.values())
      .filter(response => response.apiId === apiId && response.endpoint === endpoint)
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
    
    return responses[0];
  }
}

export const storage = new MemStorage();

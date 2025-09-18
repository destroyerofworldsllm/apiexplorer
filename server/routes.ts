import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { executeApiSchema, insertApiConfigurationSchema } from "@shared/schema";
import { apiRequest } from "../client/src/lib/queryClient";
import axios from "axios";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all API configurations
  app.get("/api/configurations", async (req, res) => {
    try {
      const configurations = await storage.getApiConfigurations();
      res.json(configurations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch API configurations" });
    }
  });

  // Get specific API configuration
  app.get("/api/configurations/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const configuration = await storage.getApiConfiguration(id);
      
      if (!configuration) {
        return res.status(404).json({ message: "API configuration not found" });
      }
      
      res.json(configuration);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch API configuration" });
    }
  });

  // Create new API configuration
  app.post("/api/configurations", async (req, res) => {
    try {
      const validatedData = insertApiConfigurationSchema.parse(req.body);
      const configuration = await storage.createApiConfiguration(validatedData);
      res.status(201).json(configuration);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Invalid configuration data" });
    }
  });

  // Update API configuration
  app.put("/api/configurations/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const validatedData = insertApiConfigurationSchema.partial().parse(req.body);
      const configuration = await storage.updateApiConfiguration(id, validatedData);
      
      if (!configuration) {
        return res.status(404).json({ message: "API configuration not found" });
      }
      
      res.json(configuration);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Invalid configuration data" });
    }
  });

  // Execute API call
  app.post("/api/execute", async (req, res) => {
    try {
      const validatedData = executeApiSchema.parse(req.body);
      const { apiId, endpoint, method, customHeaders, body } = validatedData;

      // Get API configuration
      const apiConfig = await storage.getApiConfiguration(apiId);
      if (!apiConfig) {
        return res.status(404).json({ message: "API configuration not found" });
      }

      // Filter sensitive headers before using them
      const sensitiveHeaders = ['cookie', 'set-cookie', 'authorization', 'x-api-key'];
      const filteredCustomHeaders = Object.fromEntries(
        Object.entries(customHeaders || {}).filter(([key]) => 
          !sensitiveHeaders.some(sensitive => key.toLowerCase().includes(sensitive.toLowerCase()))
        )
      );

      // Build request headers
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'User-Agent': 'API-Playground/1.0',
        ...apiConfig.customHeaders,
        ...filteredCustomHeaders,
      };

      // Add authentication headers
      if (apiConfig.authType === "api_key" && apiConfig.authConfig?.apiKey) {
        const headerName = apiConfig.authConfig.headerName || "X-API-Key";
        headers[headerName] = apiConfig.authConfig.apiKey;
      } else if (apiConfig.authType === "bearer_token" && apiConfig.authConfig?.token) {
        headers["Authorization"] = `Bearer ${apiConfig.authConfig.token}`;
      } else if (apiConfig.authType === "basic_auth" && apiConfig.authConfig?.username && apiConfig.authConfig?.password) {
        const credentials = Buffer.from(`${apiConfig.authConfig.username}:${apiConfig.authConfig.password}`).toString('base64');
        headers["Authorization"] = `Basic ${credentials}`;
      }

      // Construct full URL
      const url = `${apiConfig.baseUrl}${endpoint}`;

      // Security: Validate URL to prevent SSRF attacks
      try {
        const urlObj = new URL(url);
        
        // Only allow http and https protocols
        if (!['http:', 'https:'].includes(urlObj.protocol)) {
          return res.status(400).json({ message: "Invalid protocol. Only HTTP and HTTPS are allowed." });
        }
        
        // Prevent access to private/internal networks
        const hostname = urlObj.hostname;
        const ip = hostname.match(/^\d+\.\d+\.\d+\.\d+$/);
        
        if (ip) {
          const parts = hostname.split('.').map(Number);
          // Block private IPv4 ranges: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, 127.0.0.0/8
          if (
            (parts[0] === 10) ||
            (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) ||
            (parts[0] === 192 && parts[1] === 168) ||
            (parts[0] === 127) ||
            (parts[0] === 0) ||
            (parts[0] === 169 && parts[1] === 254) // Link-local
          ) {
            return res.status(400).json({ message: "Access to private networks is not allowed." });
          }
        }
        
        // Block localhost variations
        if (['localhost', '0.0.0.0'].includes(hostname.toLowerCase())) {
          return res.status(400).json({ message: "Access to localhost is not allowed." });
        }
        
      } catch (urlError) {
        return res.status(400).json({ message: "Invalid URL format." });
      }


      // Record start time
      const startTime = Date.now();

      try {
        // Make API request
        const response = await axios({
          method: method.toLowerCase() as any,
          url,
          headers,
          data: body,
          timeout: 30000, // 30 second timeout
          maxContentLength: 10 * 1024 * 1024, // 10MB max response size
          maxBodyLength: 1 * 1024 * 1024, // 1MB max request body size
          validateStatus: () => true, // Don't throw on HTTP error status codes
        });

        const responseTime = Date.now() - startTime;

        // Store response
        const apiResponse = await storage.createApiResponse({
          apiId,
          endpoint,
          method: method.toUpperCase(),
          statusCode: response.status,
          responseData: response.data,
          responseHeaders: response.headers as Record<string, string>,
          responseTime,
        });

        // Filter sensitive headers from response
        const filteredResponseHeaders = Object.fromEntries(
          Object.entries(response.headers || {}).filter(([key]) => 
            !['set-cookie', 'cookie', 'authorization', 'www-authenticate'].some(sensitive => 
              key.toLowerCase().includes(sensitive.toLowerCase())
            )
          )
        );

        res.json({
          success: true,
          statusCode: response.status,
          statusText: response.statusText,
          data: response.data,
          headers: filteredResponseHeaders,
          responseTime,
          url,
        });

      } catch (error: any) {
        const responseTime = Date.now() - startTime;
        
        // Store error response
        await storage.createApiResponse({
          apiId,
          endpoint,
          method: method.toUpperCase(),
          statusCode: error.response?.status || 0,
          responseData: { error: error.message },
          responseHeaders: error.response?.headers || {},
          responseTime,
        });

        res.status(500).json({
          success: false,
          error: error.message,
          statusCode: error.response?.status || 0,
          data: error.response?.data,
          responseTime,
          url,
        });
      }
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Invalid request data" });
    }
  });

  // Get API responses history
  app.get("/api/responses/:apiId", async (req, res) => {
    try {
      const { apiId } = req.params;
      const responses = await storage.getApiResponses(apiId);
      res.json(responses);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch API responses" });
    }
  });

  // Get recent response for an endpoint
  app.get("/api/responses/:apiId/:endpoint", async (req, res) => {
    try {
      const { apiId, endpoint } = req.params;
      const response = await storage.getRecentResponse(apiId, decodeURIComponent(endpoint));
      
      if (!response) {
        return res.status(404).json({ message: "No recent response found" });
      }
      
      res.json(response);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch recent response" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

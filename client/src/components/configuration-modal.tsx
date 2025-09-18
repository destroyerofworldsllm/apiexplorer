import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2, X, Save } from "lucide-react";
import { ApiConfiguration, InsertApiConfiguration } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ConfigurationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  apiId?: string;
}

interface CustomHeader {
  name: string;
  value: string;
}

const categories = [
  { value: "development", label: "Development" },
  { value: "weather", label: "Weather" },
  { value: "social", label: "Social" },
  { value: "finance", label: "Finance" },
  { value: "entertainment", label: "Entertainment" },
];

const authTypes = [
  { value: "none", label: "None" },
  { value: "api_key", label: "API Key" },
  { value: "bearer_token", label: "Bearer Token" },
  { value: "basic_auth", label: "Basic Auth" },
];

export function ConfigurationModal({ open, onOpenChange, apiId }: ConfigurationModalProps) {
  const [formData, setFormData] = useState<Partial<InsertApiConfiguration>>({
    name: "",
    baseUrl: "",
    description: "",
    category: "development",
    icon: "fas fa-code",
    authType: "none",
    authConfig: {},
    customHeaders: {},
    endpoints: [],
    isPublic: true,
    requiresAuth: false,
    rateLimited: false,
  });
  const [customHeaders, setCustomHeaders] = useState<CustomHeader[]>([]);
  const [endpoints, setEndpoints] = useState<any[]>([]);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: existingApi } = useQuery<ApiConfiguration>({
    queryKey: ["/api/configurations", apiId],
    enabled: !!apiId,
  });

  useEffect(() => {
    if (existingApi) {
      setFormData({
        name: existingApi.name,
        baseUrl: existingApi.baseUrl,
        description: existingApi.description,
        category: existingApi.category,
        icon: existingApi.icon,
        authType: existingApi.authType,
        authConfig: existingApi.authConfig || {},
        customHeaders: existingApi.customHeaders || {},
        endpoints: existingApi.endpoints,
        isPublic: existingApi.isPublic,
        requiresAuth: existingApi.requiresAuth,
        rateLimited: existingApi.rateLimited,
      });

      // Convert custom headers to array format
      const headersArray = Object.entries(existingApi.customHeaders || {}).map(([name, value]) => ({
        name,
        value,
      }));
      setCustomHeaders(headersArray);
      setEndpoints(existingApi.endpoints || []);
    } else {
      // Reset form for new API
      setFormData({
        name: "",
        baseUrl: "",
        description: "",
        category: "development",
        icon: "fas fa-code",
        authType: "none",
        authConfig: {},
        customHeaders: {},
        endpoints: [],
        isPublic: true,
        requiresAuth: false,
        rateLimited: false,
      });
      setCustomHeaders([]);
      setEndpoints([]);
    }
  }, [existingApi, open]);

  const saveMutation = useMutation({
    mutationFn: async (data: InsertApiConfiguration) => {
      if (apiId) {
        const response = await apiRequest("PUT", `/api/configurations/${apiId}`, data);
        return response.json();
      } else {
        const response = await apiRequest("POST", "/api/configurations", data);
        return response.json();
      }
    },
    onSuccess: () => {
      toast({
        title: "Configuration saved",
        description: "API configuration has been saved successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/configurations"] });
      onOpenChange(false);
    },
    onError: (error: any) => {
      toast({
        title: "Save failed",
        description: error.message || "Failed to save API configuration",
        variant: "destructive",
      });
    },
  });

  const addCustomHeader = () => {
    setCustomHeaders([...customHeaders, { name: "", value: "" }]);
  };

  const removeCustomHeader = (index: number) => {
    setCustomHeaders(customHeaders.filter((_, i) => i !== index));
  };

  const updateCustomHeader = (index: number, field: 'name' | 'value', value: string) => {
    const updated = [...customHeaders];
    updated[index][field] = value;
    setCustomHeaders(updated);
  };

  const addEndpoint = () => {
    setEndpoints([...endpoints, { name: "", path: "", method: "GET", icon: "fas fa-code" }]);
  };

  const removeEndpoint = (index: number) => {
    setEndpoints(endpoints.filter((_, i) => i !== index));
  };

  const updateEndpoint = (index: number, field: string, value: string) => {
    const updated = [...endpoints];
    updated[index][field] = value;
    setEndpoints(updated);
  };

  const handleSave = () => {
    // Convert custom headers array back to object
    const headersObject = customHeaders.reduce((acc, header) => {
      if (header.name && header.value) {
        acc[header.name] = header.value;
      }
      return acc;
    }, {} as Record<string, string>);

    const dataToSave: InsertApiConfiguration = {
      ...formData,
      customHeaders: headersObject,
      endpoints,
    } as InsertApiConfiguration;

    saveMutation.mutate(dataToSave);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card max-w-4xl max-h-[80vh] overflow-y-auto" data-testid="modal-configuration">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl font-bold text-neon-cyan">
              {apiId ? "Edit API Configuration" : "Add New API"}
            </DialogTitle>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => onOpenChange(false)}
              data-testid="button-close-modal"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">API Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., GitHub API"
                data-testid="input-api-name"
              />
            </div>
            <div>
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value })}
              >
                <SelectTrigger data-testid="select-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="baseUrl">Base URL</Label>
            <Input
              id="baseUrl"
              value={formData.baseUrl}
              onChange={(e) => setFormData({ ...formData, baseUrl: e.target.value })}
              placeholder="https://api.example.com"
              data-testid="input-base-url"
            />
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description || ""}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Brief description of the API..."
              data-testid="textarea-description"
            />
          </div>

          {/* Authentication */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-neon-green">Authentication</h3>
            
            <div>
              <Label htmlFor="authType">Auth Type</Label>
              <Select
                value={formData.authType}
                onValueChange={(value) => setFormData({ 
                  ...formData, 
                  authType: value,
                  requiresAuth: value !== "none"
                })}
              >
                <SelectTrigger data-testid="select-auth-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {authTypes.map((auth) => (
                    <SelectItem key={auth.value} value={auth.value}>
                      {auth.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {formData.authType === "api_key" && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="apiKey">API Key</Label>
                  <Input
                    id="apiKey"
                    type="password"
                    value={formData.authConfig?.apiKey || ""}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      authConfig: { ...(formData.authConfig || {}), apiKey: e.target.value }
                    })}
                    placeholder="Your API key..."
                    data-testid="input-api-key"
                  />
                </div>
                <div>
                  <Label htmlFor="headerName">Header Name</Label>
                  <Input
                    id="headerName"
                    value={formData.authConfig?.headerName || "X-API-Key"}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      authConfig: { ...(formData.authConfig || {}), headerName: e.target.value }
                    })}
                    placeholder="X-API-Key"
                    data-testid="input-header-name"
                  />
                </div>
              </div>
            )}

            {formData.authType === "bearer_token" && (
              <div>
                <Label htmlFor="token">Bearer Token</Label>
                <Input
                  id="token"
                  type="password"
                  value={formData.authConfig?.token || ""}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    authConfig: { ...(formData.authConfig || {}), token: e.target.value }
                  })}
                  placeholder="Your bearer token..."
                  data-testid="input-bearer-token"
                />
              </div>
            )}

            {formData.authType === "basic_auth" && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    value={formData.authConfig?.username || ""}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      authConfig: { ...(formData.authConfig || {}), username: e.target.value }
                    })}
                    placeholder="Username"
                    data-testid="input-username"
                  />
                </div>
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={formData.authConfig?.password || ""}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      authConfig: { ...(formData.authConfig || {}), password: e.target.value }
                    })}
                    placeholder="Password"
                    data-testid="input-password"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Custom Headers */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-neon-pink">Custom Headers</h3>
              <Button
                variant="outline"
                size="sm"
                onClick={addCustomHeader}
                className="bg-accent/20 text-accent hover:bg-accent/30"
                data-testid="button-add-header"
              >
                <Plus className="mr-1 h-4 w-4" />
                Add Header
              </Button>
            </div>
            
            {customHeaders.map((header, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  placeholder="Header name"
                  value={header.name}
                  onChange={(e) => updateCustomHeader(index, 'name', e.target.value)}
                  data-testid={`input-header-name-${index}`}
                />
                <Input
                  placeholder="Header value"
                  value={header.value}
                  onChange={(e) => updateCustomHeader(index, 'value', e.target.value)}
                  data-testid={`input-header-value-${index}`}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeCustomHeader(index)}
                  className="text-destructive hover:text-destructive-foreground"
                  data-testid={`button-remove-header-${index}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          {/* Endpoints */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-neon-cyan">Endpoints</h3>
              <Button
                variant="outline"
                size="sm"
                onClick={addEndpoint}
                className="bg-secondary/20 text-secondary hover:bg-secondary/30"
                data-testid="button-add-endpoint"
              >
                <Plus className="mr-1 h-4 w-4" />
                Add Endpoint
              </Button>
            </div>
            
            {endpoints.map((endpoint, index) => (
              <div key={index} className="grid grid-cols-4 gap-2">
                <Input
                  placeholder="Endpoint name"
                  value={endpoint.name}
                  onChange={(e) => updateEndpoint(index, 'name', e.target.value)}
                  data-testid={`input-endpoint-name-${index}`}
                />
                <Input
                  placeholder="Path (e.g., /users)"
                  value={endpoint.path}
                  onChange={(e) => updateEndpoint(index, 'path', e.target.value)}
                  data-testid={`input-endpoint-path-${index}`}
                />
                <Select
                  value={endpoint.method}
                  onValueChange={(value) => updateEndpoint(index, 'method', value)}
                >
                  <SelectTrigger data-testid={`select-endpoint-method-${index}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GET">GET</SelectItem>
                    <SelectItem value="POST">POST</SelectItem>
                    <SelectItem value="PUT">PUT</SelectItem>
                    <SelectItem value="DELETE">DELETE</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeEndpoint(index)}
                  className="text-destructive hover:text-destructive-foreground"
                  data-testid={`button-remove-endpoint-${index}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-border">
            <Button 
              variant="ghost" 
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button 
              className="api-button text-white" 
              onClick={handleSave}
              disabled={saveMutation.isPending}
              data-testid="button-save-configuration"
            >
              <Save className="mr-2 h-4 w-4" />
              {saveMutation.isPending ? "Saving..." : "Save Configuration"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

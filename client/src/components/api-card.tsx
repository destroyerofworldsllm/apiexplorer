import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Settings, Copy, User, Folder, Search, Sun, Calendar, FileText, Users, MessageCircle, File, Shield, Phone, Building, DollarSign } from "lucide-react";
import { ApiConfiguration, ExecuteApiRequest } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { SyntaxHighlighter } from "./syntax-highlighter";

interface ApiCardProps {
  api: ApiConfiguration;
  onResponse: (response: any) => void;
  onConfigure: () => void;
}

const iconMap: Record<string, any> = {
  "fas fa-user": User,
  "fas fa-folder": Folder,
  "fas fa-search": Search,
  "fas fa-sun": Sun,
  "fas fa-calendar": Calendar,
  "fas fa-file-alt": FileText,
  "fas fa-users": Users,
  "fas fa-comments": MessageCircle,
  "fas fa-file": File,
  "fas fa-shield-alt": Shield,
  "fas fa-phone": Phone,
  "fas fa-building": Building,
  "fas fa-dollar-sign": DollarSign,
};

const categoryColors: Record<string, string> = {
  development: "bg-neon-green/20 text-neon-green",
  weather: "bg-neon-yellow/20 text-neon-yellow",
  social: "bg-neon-pink/20 text-neon-pink",
  finance: "bg-neon-cyan/20 text-neon-cyan",
  entertainment: "bg-neon-purple/20 text-neon-purple",
  government: "bg-blue-500/20 text-blue-400",
};

export function ApiCard({ api, onResponse, onConfigure }: ApiCardProps) {
  const [selectedResponse, setSelectedResponse] = useState<any>(null);
  const { toast } = useToast();

  const executeApiMutation = useMutation({
    mutationFn: async (request: ExecuteApiRequest) => {
      const response = await apiRequest("POST", "/api/execute", request);
      return response.json();
    },
    onSuccess: (data) => {
      onResponse(data);
      // Show preview in card
      if (data.success) {
        setSelectedResponse({
          data: data.data,
          status: data.statusCode,
          responseTime: data.responseTime,
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: "API Call Failed",
        description: error.message || "An error occurred while executing the API call",
        variant: "destructive",
      });
    },
  });

  const handleExecuteEndpoint = (endpoint: { name: string; path: string; method: string }) => {
    executeApiMutation.mutate({
      apiId: api.id,
      endpoint: endpoint.path,
      method: endpoint.method,
    });
  };

  const copyResponse = async () => {
    if (selectedResponse) {
      await navigator.clipboard.writeText(JSON.stringify(selectedResponse.data, null, 2));
      toast({
        title: "Copied to clipboard",
        description: "Response data has been copied to your clipboard",
      });
    }
  };

  const getEndpointIcon = (iconString: string) => {
    const IconComponent = iconMap[iconString];
    return IconComponent ? <IconComponent className="mr-1 h-4 w-4" /> : <span className={iconString + " mr-1"} />;
  };

  const getApiIcon = (iconString: string) => {
    if (iconString.includes("fa-github")) return <i className="fab fa-github text-2xl mr-3" />;
    if (iconString.includes("fa-cloud-sun")) return <i className="fas fa-cloud-sun text-2xl mr-3 text-neon-yellow" />;
    if (iconString.includes("fa-database")) return <i className="fas fa-database text-2xl mr-3 text-neon-pink" />;
    return <i className={iconString + " text-2xl mr-3"} />;
  };

  const getButtonClass = () => {
    if (api.category === "weather") return "api-button-cyan";
    if (api.category === "development") return api.name.includes("JSONPlaceholder") ? "api-button-purple" : "api-button";
    return "api-button";
  };

  return (
    <Card className="glass-card neon-glow hover:shadow-lg hover:shadow-primary/20 transition-all duration-300" data-testid={`card-api-${api.id}`}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center mb-2">
              {getApiIcon(api.icon)}
              <h3 className="text-xl font-semibold" data-testid={`text-api-name-${api.id}`}>{api.name}</h3>
              <Badge 
                className={`ml-2 ${categoryColors[api.category] || "bg-muted/20 text-muted-foreground"}`}
                data-testid={`badge-category-${api.id}`}
              >
                {api.category}
              </Badge>
            </div>
            <p className="text-muted-foreground text-sm mb-3" data-testid={`text-description-${api.id}`}>
              {api.description}
            </p>
            <div className="flex items-center text-xs text-muted-foreground space-x-4">
              <span data-testid={`status-public-${api.id}`}>
                <i className="fas fa-eye mr-1"></i>
                {api.isPublic ? "Public" : "Private"}
              </span>
              <span data-testid={`status-auth-${api.id}`}>
                <i className="fas fa-key mr-1"></i>
                {api.requiresAuth ? "Auth Required" : "No Auth"}
              </span>
              <span data-testid={`status-rate-limit-${api.id}`}>
                <i className={`fas ${api.rateLimited ? "fa-tachometer-alt" : "fa-infinity"} mr-1`}></i>
                {api.rateLimited ? "Rate Limited" : "Unlimited"}
              </span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-neon-cyan" data-testid={`rating-${api.id}`}>
              {api.rating}.0
            </div>
            <div className="text-xs text-muted-foreground">Rating</div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {api.endpoints.map((endpoint, index) => (
            <Button
              key={index}
              className={`${getButtonClass()} text-white text-sm font-medium`}
              onClick={() => handleExecuteEndpoint(endpoint)}
              disabled={executeApiMutation.isPending}
              data-testid={`button-endpoint-${api.id}-${index}`}
            >
              {getEndpointIcon(endpoint.icon)}
              {endpoint.name}
            </Button>
          ))}
          <Button
            variant="secondary"
            className="bg-muted/50 text-muted-foreground hover:bg-muted"
            onClick={onConfigure}
            data-testid={`button-configure-${api.id}`}
          >
            <Settings className="mr-1 h-4 w-4" />
            Configure
          </Button>
        </div>

        <div className="code-block rounded-lg p-4 text-sm font-mono">
          <div className="flex items-center justify-between mb-2">
            <span className="text-neon-cyan">Response Preview</span>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-muted-foreground hover:text-foreground h-6 px-2"
              onClick={copyResponse}
              disabled={!selectedResponse}
              data-testid={`button-copy-response-${api.id}`}
            >
              <Copy className="mr-1 h-3 w-3" />
              Copy
            </Button>
          </div>
          
          {executeApiMutation.isPending ? (
            <div className="text-center py-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neon-cyan mx-auto"></div>
              <p className="text-xs text-muted-foreground mt-2">Executing API call...</p>
            </div>
          ) : selectedResponse ? (
            <SyntaxHighlighter 
              data={selectedResponse.data} 
              maxLines={5}
              className="text-xs"
            />
          ) : (
            <pre className="syntax-highlight text-xs text-muted-foreground italic">
              Click an endpoint button to see the response...
            </pre>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

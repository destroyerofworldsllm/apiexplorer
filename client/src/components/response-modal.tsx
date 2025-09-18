import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Copy, X, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { SyntaxHighlighter } from "./syntax-highlighter";

interface ResponseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  response: any;
}

export function ResponseModal({ open, onOpenChange, response }: ResponseModalProps) {
  const [prettified, setPrettified] = useState(false);
  const { toast } = useToast();

  const copyResponse = async () => {
    if (response?.data) {
      await navigator.clipboard.writeText(JSON.stringify(response.data, null, 2));
      toast({
        title: "Copied to clipboard",
        description: "Response data has been copied to your clipboard",
      });
    }
  };

  const prettifyResponse = () => {
    setPrettified(!prettified);
    toast({
      title: prettified ? "Prettify disabled" : "Prettify enabled",
      description: prettified ? "Showing raw response" : "Showing formatted response",
    });
  };

  if (!response) return null;

  const getStatusColor = (status: number) => {
    if (status >= 200 && status < 300) return "text-neon-green";
    if (status >= 400 && status < 500) return "text-neon-yellow";
    if (status >= 500) return "text-destructive";
    return "text-muted-foreground";
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card max-w-6xl max-h-[80vh] overflow-y-auto" data-testid="modal-response">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-2xl font-bold text-neon-cyan">
                API Response
              </DialogTitle>
              <p className="text-sm text-muted-foreground mt-1" data-testid="text-response-summary">
                {response.method || "GET"} {response.url} - 
                <span className={getStatusColor(response.statusCode)}>
                  {" "}{response.statusCode} {response.statusText || "OK"}
                </span>
                {response.responseTime && (
                  <span className="text-neon-cyan"> ({response.responseTime}ms)</span>
                )}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={copyResponse}
                className="bg-secondary/20 text-secondary hover:bg-secondary/30"
                data-testid="button-copy-response"
              >
                <Copy className="mr-1 h-4 w-4" />
                Copy
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={prettifyResponse}
                className="bg-accent/20 text-accent hover:bg-accent/30"
                data-testid="button-prettify-response"
              >
                <Sparkles className="mr-1 h-4 w-4" />
                {prettified ? "Raw" : "Prettify"}
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => onOpenChange(false)}
                data-testid="button-close-response-modal"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </DialogHeader>

        <Tabs defaultValue="response" className="mt-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="response" data-testid="tab-response">Response Body</TabsTrigger>
            <TabsTrigger value="headers" data-testid="tab-headers">Headers</TabsTrigger>
            <TabsTrigger value="metadata" data-testid="tab-metadata">Metadata</TabsTrigger>
          </TabsList>

          <TabsContent value="response" className="mt-4">
            <div className="code-block rounded-lg p-4 text-sm font-mono max-h-96 overflow-auto" data-testid="response-body">
              {response.success ? (
                <SyntaxHighlighter 
                  data={response.data} 
                  prettified={prettified}
                  className="text-sm"
                />
              ) : (
                <div className="text-destructive">
                  <div className="text-lg font-semibold mb-2">Error Response</div>
                  <SyntaxHighlighter 
                    data={response.data || { error: response.error }}
                    prettified={prettified}
                    className="text-sm"
                  />
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="headers" className="mt-4">
            <div className="code-block rounded-lg p-4 text-sm font-mono max-h-96 overflow-auto" data-testid="response-headers">
              {response.headers ? (
                <div className="space-y-1">
                  {Object.entries(response.headers).map(([key, value]) => (
                    <div key={key} className="flex">
                      <span className="text-neon-cyan min-w-0 flex-shrink-0 mr-2">{key}:</span>
                      <span className="text-foreground break-all">{String(value)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-muted-foreground italic">No headers available</div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="metadata" className="mt-4">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-neon-green mb-2">Request Information</h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">URL:</span>
                      <span className="ml-2 font-mono text-neon-cyan break-all" data-testid="text-request-url">
                        {response.url}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Method:</span>
                      <Badge variant="outline" className="ml-2" data-testid="badge-request-method">
                        {response.method || "GET"}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-neon-green mb-2">Response Information</h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Status Code:</span>
                      <Badge 
                        variant="outline" 
                        className={`ml-2 ${getStatusColor(response.statusCode)}`}
                        data-testid="badge-status-code"
                      >
                        {response.statusCode}
                      </Badge>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Response Time:</span>
                      <span className="ml-2 text-neon-cyan" data-testid="text-response-time">
                        {response.responseTime}ms
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Success:</span>
                      <Badge 
                        variant="outline" 
                        className={`ml-2 ${response.success ? "text-neon-green" : "text-destructive"}`}
                        data-testid="badge-success-status"
                      >
                        {response.success ? "✓" : "✗"}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-neon-green mb-2">Data Analysis</h4>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Response Size:</span>
                    <span className="ml-2 text-foreground" data-testid="text-response-size">
                      {response.data ? JSON.stringify(response.data).length : 0} bytes
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Data Type:</span>
                    <span className="ml-2 text-foreground" data-testid="text-data-type">
                      {response.data ? typeof response.data : "N/A"}
                    </span>
                  </div>
                  {Array.isArray(response.data) && (
                    <div>
                      <span className="text-muted-foreground">Array Length:</span>
                      <span className="ml-2 text-foreground" data-testid="text-array-length">
                        {response.data.length} items
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

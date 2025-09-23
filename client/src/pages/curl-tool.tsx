import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Copy, Play, Terminal, Download, Globe } from "lucide-react";
import { Navigation } from "@/components/navigation";
import { SyntaxHighlighter } from "@/components/syntax-highlighter";
import { useToast } from "@/hooks/use-toast";

export default function CurlTool() {
  const [url, setUrl] = useState("");
  const [method, setMethod] = useState("GET");
  const [headers, setHeaders] = useState<{key: string, value: string}[]>([{key: "", value: ""}]);
  const [body, setBody] = useState("");
  const [followRedirects, setFollowRedirects] = useState(true);
  const [insecure, setInsecure] = useState(false);
  const [timeout, setTimeout] = useState("30");
  const [userAgent, setUserAgent] = useState("");
  const [outputFormat, setOutputFormat] = useState("json");
  const [generatedCommand, setGeneratedCommand] = useState("");
  const { toast } = useToast();

  const httpMethods = ["GET", "POST", "PUT", "DELETE", "PATCH", "HEAD", "OPTIONS"];
  
  const commonHeaders = [
    "Authorization", "Content-Type", "Accept", "User-Agent", 
    "X-API-Key", "X-Auth-Token", "Accept-Language"
  ];

  const addHeader = () => {
    setHeaders([...headers, {key: "", value: ""}]);
  };

  const updateHeader = (index: number, field: "key" | "value", value: string) => {
    const newHeaders = [...headers];
    newHeaders[index][field] = value;
    setHeaders(newHeaders);
  };

  const removeHeader = (index: number) => {
    if (headers.length > 1) {
      setHeaders(headers.filter((_, i) => i !== index));
    }
  };

  const generateCurlCommand = () => {
    if (!url) {
      toast({
        title: "URL Required",
        description: "Please enter a URL to generate the cURL command.",
        variant: "destructive"
      });
      return;
    }

    let command = `curl -X ${method}`;
    
    // Add URL
    command += ` "${url}"`;
    
    // Add headers
    headers.forEach(header => {
      if (header.key && header.value) {
        command += ` \\\n  -H "${header.key}: ${header.value}"`;
      }
    });
    
    // Add User-Agent if specified
    if (userAgent) {
      command += ` \\\n  -H "User-Agent: ${userAgent}"`;
    }
    
    // Add body for POST/PUT/PATCH
    if (["POST", "PUT", "PATCH"].includes(method) && body) {
      command += ` \\\n  -d '${body}'`;
    }
    
    // Add options
    if (followRedirects) {
      command += ` \\\n  -L`;
    }
    
    if (insecure) {
      command += ` \\\n  -k`;
    }
    
    if (timeout !== "30") {
      command += ` \\\n  --max-time ${timeout}`;
    }
    
    // Add output formatting
    if (outputFormat === "json") {
      command += ` \\\n  -s | jq '.'`;
    } else if (outputFormat === "headers") {
      command += ` \\\n  -I`;
    } else if (outputFormat === "verbose") {
      command += ` \\\n  -v`;
    }

    setGeneratedCommand(command);
    
    toast({
      title: "cURL Command Generated",
      description: "Your command is ready to copy and use!"
    });
  };

  const copyCommand = async () => {
    if (!generatedCommand) return;
    
    try {
      await navigator.clipboard.writeText(generatedCommand);
      toast({
        title: "Copied!",
        description: "cURL command copied to clipboard."
      });
    } catch (err) {
      toast({
        title: "Copy Failed",
        description: "Unable to copy to clipboard.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Floating background orbs */}
      <div className="floating-orb w-96 h-96 bg-neon-purple -top-48 -left-48 animate-float" style={{animationDelay: '0s'}}></div>
      <div className="floating-orb w-80 h-80 bg-neon-cyan top-1/4 -right-40 animate-float" style={{animationDelay: '2s'}}></div>
      <div className="floating-orb w-64 h-64 bg-neon-pink bottom-1/4 -left-32 animate-float" style={{animationDelay: '4s'}}></div>

      <Navigation />

      <div className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-4">
            <Terminal className="h-8 w-8 text-neon-cyan" />
            <h1 className="text-4xl font-bold neon-text">
              <span className="text-primary">cURL</span>{" "}
              <span className="text-neon-cyan">Builder</span>
            </h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl">
            Build cURL commands with an intuitive interface. No more remembering complex flags and syntax - 
            just fill in the form and get a perfectly formatted command.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input Form */}
          <div className="space-y-6">
            <Card className="glass-card border-border/50">
              <CardHeader>
                <CardTitle className="text-neon-green">Request Configuration</CardTitle>
                <CardDescription>Configure your HTTP request parameters</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-4 gap-2">
                  <div>
                    <Label htmlFor="method">Method</Label>
                    <Select value={method} onValueChange={setMethod}>
                      <SelectTrigger data-testid="select-method">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {httpMethods.map(m => (
                          <SelectItem key={m} value={m}>{m}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-3">
                    <Label htmlFor="url">URL</Label>
                    <Input 
                      id="url"
                      placeholder="https://api.example.com/data"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      data-testid="input-url"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Tabs defaultValue="headers" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="headers">Headers</TabsTrigger>
                <TabsTrigger value="body">Body</TabsTrigger>
                <TabsTrigger value="options">Options</TabsTrigger>
              </TabsList>
              
              <TabsContent value="headers" className="space-y-4">
                <Card className="glass-card border-border/50">
                  <CardHeader>
                    <CardTitle className="text-sm">HTTP Headers</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {headers.map((header, index) => (
                      <div key={index} className="flex space-x-2">
                        <Select value={header.key} onValueChange={(value) => updateHeader(index, "key", value)}>
                          <SelectTrigger className="w-1/3">
                            <SelectValue placeholder="Header name" />
                          </SelectTrigger>
                          <SelectContent>
                            {commonHeaders.map(h => (
                              <SelectItem key={h} value={h}>{h}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Input 
                          placeholder="Header value"
                          value={header.value}
                          onChange={(e) => updateHeader(index, "value", e.target.value)}
                          className="flex-1"
                        />
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => removeHeader(index)}
                          disabled={headers.length === 1}
                        >
                          ×
                        </Button>
                      </div>
                    ))}
                    <Button variant="outline" onClick={addHeader} className="w-full">
                      Add Header
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="body" className="space-y-4">
                <Card className="glass-card border-border/50">
                  <CardHeader>
                    <CardTitle className="text-sm">Request Body</CardTitle>
                    <CardDescription>
                      Available for POST, PUT, and PATCH requests
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Textarea 
                      placeholder='{"key": "value"}'
                      value={body}
                      onChange={(e) => setBody(e.target.value)}
                      rows={6}
                      disabled={!["POST", "PUT", "PATCH"].includes(method)}
                      data-testid="textarea-body"
                    />
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="options" className="space-y-4">
                <Card className="glass-card border-border/50">
                  <CardHeader>
                    <CardTitle className="text-sm">Advanced Options</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="follow-redirects"
                        checked={followRedirects}
                        onCheckedChange={(checked) => setFollowRedirects(checked === true)}
                      />
                      <Label htmlFor="follow-redirects">Follow redirects (-L)</Label>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="insecure"
                        checked={insecure}
                        onCheckedChange={(checked) => setInsecure(checked === true)}
                      />
                      <Label htmlFor="insecure">Allow insecure connections (-k)</Label>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="timeout">Timeout (seconds)</Label>
                        <Input 
                          id="timeout"
                          type="number"
                          value={timeout}
                          onChange={(e) => setTimeout(e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="output-format">Output Format</Label>
                        <Select value={outputFormat} onValueChange={setOutputFormat}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="raw">Raw</SelectItem>
                            <SelectItem value="json">JSON (with jq)</SelectItem>
                            <SelectItem value="headers">Headers only</SelectItem>
                            <SelectItem value="verbose">Verbose</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="user-agent">Custom User-Agent</Label>
                      <Input 
                        id="user-agent"
                        placeholder="MyApp/1.0"
                        value={userAgent}
                        onChange={(e) => setUserAgent(e.target.value)}
                      />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            <Button 
              onClick={generateCurlCommand}
              className="w-full api-button text-white"
              size="lg"
              data-testid="button-generate"
            >
              <Play className="mr-2 h-5 w-5" />
              Generate cURL Command
            </Button>
          </div>

          {/* Generated Command */}
          <div className="space-y-6">
            <Card className="glass-card border-border/50">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-neon-pink">Generated Command</CardTitle>
                  {generatedCommand && (
                    <div className="flex space-x-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={copyCommand}
                        data-testid="button-copy"
                      >
                        <Copy className="mr-2 h-4 w-4" />
                        Copy
                      </Button>
                    </div>
                  )}
                </div>
                <CardDescription>
                  Your command will appear here when you click Generate
                </CardDescription>
              </CardHeader>
              <CardContent>
                {generatedCommand ? (
                  <div className="space-y-4">
                    <pre className="bg-muted/50 p-4 rounded-lg overflow-x-auto">
                      <code className="text-sm text-foreground whitespace-pre-wrap break-all">
                        {generatedCommand}
                      </code>
                    </pre>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary">Ready to use</Badge>
                      <Badge variant="outline">Copy & paste into terminal</Badge>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <Terminal className="mx-auto h-12 w-12 mb-4 opacity-50" />
                    <p>Configure your request and click Generate to see the cURL command</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Examples */}
            <Card className="glass-card border-border/50">
              <CardHeader>
                <CardTitle className="text-sm text-neon-green">Quick Examples</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button 
                  variant="ghost" 
                  className="w-full text-left justify-start"
                  onClick={() => {
                    setUrl("https://api.github.com/users/octocat");
                    setMethod("GET");
                    setHeaders([{key: "Accept", value: "application/vnd.github.v3+json"}]);
                  }}
                  data-testid="example-github"
                >
                  <Globe className="mr-2 h-4 w-4" />
                  GitHub API Example
                </Button>
                <Button 
                  variant="ghost" 
                  className="w-full text-left justify-start"
                  onClick={() => {
                    setUrl("https://jsonplaceholder.typicode.com/posts");
                    setMethod("POST");
                    setHeaders([{key: "Content-Type", value: "application/json"}]);
                    setBody('{"title": "My Post", "body": "Post content", "userId": 1}');
                  }}
                  data-testid="example-json"
                >
                  <Download className="mr-2 h-4 w-4" />
                  JSON POST Example
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
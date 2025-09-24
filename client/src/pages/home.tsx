import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Settings, Plus, Download, Bolt, Terminal } from "lucide-react";
import { Link } from "wouter";
import { ApiCard } from "@/components/api-card";
import { ConfigurationModal } from "@/components/configuration-modal";
import { ResponseModal } from "@/components/response-modal";
import { EducationalCarousel } from "@/components/educational-carousel";
import { Navigation } from "@/components/navigation";
import { ApiConfiguration } from "@shared/schema";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [configModalOpen, setConfigModalOpen] = useState(false);
  const [responseModalOpen, setResponseModalOpen] = useState(false);
  const [selectedApiId, setSelectedApiId] = useState<string>("");
  const [currentResponse, setCurrentResponse] = useState<any>(null);

  const { data: apis = [], isLoading } = useQuery<ApiConfiguration[]>({
    queryKey: ["/api/configurations"],
  });

  // Show only featured/best APIs on homepage 
  const featuredApis = apis.filter((api) => {
    const featuredNames = ["GitHub API", "OpenWeather API", "JSONPlaceholder", "Austin Open Data Portal"];
    const isPopular = featuredNames.includes(api.name);
    const matchesSearch = searchQuery ? (
      api.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      api.description?.toLowerCase().includes(searchQuery.toLowerCase())
    ) : true;
    return isPopular && matchesSearch;
  }).slice(0, 6); // Limit to 6 featured APIs

  const categories = [
    { id: "all", name: "All APIs", icon: "fas fa-globe", count: apis.length },
    { id: "government", name: "Government", icon: "fas fa-city", count: apis.filter(api => api.category === "government").length },
    { id: "social", name: "Social", icon: "fas fa-share-alt", count: apis.filter(api => api.category === "social").length },
    { id: "weather", name: "Weather", icon: "fas fa-cloud-sun", count: apis.filter(api => api.category === "weather").length },
    { id: "finance", name: "Finance", icon: "fas fa-chart-line", count: apis.filter(api => api.category === "finance").length },
    { id: "development", name: "Development", icon: "fas fa-code", count: apis.filter(api => api.category === "development").length },
    { id: "entertainment", name: "Entertainment", icon: "fas fa-gamepad", count: apis.filter(api => api.category === "entertainment").length },
  ];

  const handleApiResponse = (response: any) => {
    setCurrentResponse(response);
    setResponseModalOpen(true);
  };

  const handleConfigureApi = (apiId: string) => {
    setSelectedApiId(apiId);
    setConfigModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Floating background orbs */}
      <div className="floating-orb w-96 h-96 bg-neon-purple -top-48 -left-48 animate-float" style={{animationDelay: '0s'}}></div>
      <div className="floating-orb w-80 h-80 bg-neon-cyan top-1/4 -right-40 animate-float" style={{animationDelay: '2s'}}></div>
      <div className="floating-orb w-64 h-64 bg-neon-pink bottom-1/4 -left-32 animate-float" style={{animationDelay: '4s'}}></div>

      <Navigation />

      <div className="container mx-auto px-6 py-8">
        {/* Hero Section */}
        <section className="text-center mb-12">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 neon-text">
            <span className="text-primary">Explore</span>{" "}
            <span className="text-neon-cyan">Amazing</span>{" "}
            <span className="text-neon-pink">APIs</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Discover and interact with popular APIs through our retro-futuristic interface. 
            No coding required - just click and explore!
          </p>
          
          <div className="max-w-md mx-auto">
            <div className="relative">
              <Input 
                type="text" 
                placeholder="Search APIs..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-4 py-3 bg-card border-border focus:border-primary"
                data-testid="input-search"
              />
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            </div>
          </div>
        </section>

        {/* Educational Carousel */}
        <EducationalCarousel />

        {/* Featured APIs Section */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold neon-text">
              <span className="text-primary">Featured</span>{" "}
              <span className="text-neon-green">APIs</span>
            </h2>
            <Button variant="outline" className="border-neon-cyan text-neon-cyan hover:bg-neon-cyan hover:text-black">
              View All APIs →
            </Button>
          </div>
          
          <div className="grid gap-6">
            {featuredApis.map((api) => (
              <ApiCard
                key={api.id}
                api={api}
                onResponse={handleApiResponse}
                onConfigure={() => handleConfigureApi(api.id)}
              />
            ))}
          </div>
          
          {featuredApis.length === 0 && !isLoading && (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg">
                {searchQuery ? "No APIs found matching your search." : "No featured APIs available."}
              </p>
            </div>
          )}
        </section>

        {/* Developer Tools Preview */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold neon-text">
              <span className="text-primary">Developer</span>{" "}
              <span className="text-neon-pink">Tools</span>
            </h2>
            <Button variant="outline" className="border-neon-pink text-neon-pink hover:bg-neon-pink hover:text-black">
              View All Tools →
            </Button>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Link href="/tools/curl">
              <div className="glass-card rounded-xl p-6 hover:border-neon-cyan transition-all cursor-pointer">
                <div className="flex items-center space-x-3 mb-3">
                  <Terminal className="h-8 w-8 text-neon-cyan" />
                  <h3 className="text-xl font-semibold text-white">cURL Builder</h3>
                </div>
                <p className="text-gray-300 mb-4">
                  Generate cURL commands with an intuitive interface. No more memorizing flags!
                </p>
                <Badge className="bg-neon-cyan text-black">Available Now</Badge>
              </div>
            </Link>
            
            <div className="glass-card rounded-xl p-6 opacity-75">
              <div className="flex items-center space-x-3 mb-3">
                <div className="h-8 w-8 rounded border-2 border-dashed border-gray-500 flex items-center justify-center">
                  <span className="text-gray-500 text-xs">{ }</span>
                </div>
                <h3 className="text-xl font-semibold text-gray-400">JSON Tools</h3>
              </div>
              <p className="text-gray-400 mb-4">
                Convert, flatten, and manipulate JSON responses with ease.
              </p>
              <Badge variant="secondary">Coming Soon</Badge>
            </div>
            
            <div className="glass-card rounded-xl p-6 opacity-75">
              <div className="flex items-center space-x-3 mb-3">
                <div className="h-8 w-8 rounded border-2 border-dashed border-gray-500 flex items-center justify-center">
                  <span className="text-gray-500 text-xs">⚡</span>
                </div>
                <h3 className="text-xl font-semibold text-gray-400">API Tester</h3>
              </div>
              <p className="text-gray-400 mb-4">
                Advanced API testing with batch requests and response validation.
              </p>
              <Badge variant="secondary">Coming Soon</Badge>
            </div>
          </div>
        </section>
      </div>

      {/* Modals */}
      <ConfigurationModal
        open={configModalOpen}
        onOpenChange={setConfigModalOpen}
        apiId={selectedApiId}
      />

      <ResponseModal
        open={responseModalOpen}
        onOpenChange={setResponseModalOpen}
        response={currentResponse}
      />
    </div>
  );
}

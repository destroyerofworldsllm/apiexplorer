import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Settings, Plus, Download, Bolt } from "lucide-react";
import { ApiCard } from "@/components/api-card";
import { ConfigurationModal } from "@/components/configuration-modal";
import { ResponseModal } from "@/components/response-modal";
import { EducationalCarousel } from "@/components/educational-carousel";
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

  const filteredApis = apis.filter((api) => {
    const matchesSearch = api.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         api.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || api.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = [
    { id: "all", name: "All APIs", icon: "fas fa-globe", count: apis.length },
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

      {/* Header */}
      <header className="sticky top-0 z-50 glass-card border-b border-border/50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="text-3xl font-bold neon-text text-primary">
                <Bolt className="inline mr-2" />
                API Playground
              </div>
              <Badge variant="secondary" className="text-neon-cyan bg-card">
                v2.1.0
              </Badge>
            </div>
            
            <nav className="hidden md:flex items-center space-x-6">
              <a href="#" className="text-foreground hover:text-neon-cyan transition-colors" data-testid="nav-explore">
                Explore
              </a>
              <a href="#" className="text-foreground hover:text-neon-cyan transition-colors" data-testid="nav-documentation">
                Documentation
              </a>
              <a href="#" className="text-foreground hover:text-neon-cyan transition-colors" data-testid="nav-community">
                Community
              </a>
              <Button 
                className="api-button text-white"
                onClick={() => setConfigModalOpen(true)}
                data-testid="button-settings"
              >
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </Button>
            </nav>

            <Button variant="ghost" className="md:hidden" data-testid="button-mobile-menu">
              <i className="fas fa-bars text-xl"></i>
            </Button>
          </div>
        </div>
      </header>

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

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="glass-card rounded-xl p-6 sticky top-24">
              <h3 className="text-lg font-semibold mb-4 text-neon-cyan">Categories</h3>
              
              <div className="space-y-2">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg transition-all ${
                      selectedCategory === category.id
                        ? "bg-primary/20 text-primary border border-primary/30"
                        : "hover:bg-muted/50"
                    }`}
                    data-testid={`category-${category.id}`}
                  >
                    <i className={`${category.icon} mr-2`}></i> {category.name}
                    <span className="float-right text-xs text-muted-foreground">
                      {category.count}
                    </span>
                  </button>
                ))}
              </div>

              <hr className="border-border my-6" />

              <h3 className="text-lg font-semibold mb-4 text-neon-green">Quick Actions</h3>
              <div className="space-y-2">
                <button 
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-muted/50 transition-all"
                  onClick={() => setConfigModalOpen(true)}
                  data-testid="button-add-custom-api"
                >
                  <Plus className="inline mr-2 h-4 w-4 text-neon-green" />
                  Add Custom API
                </button>
                <button 
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-muted/50 transition-all"
                  data-testid="button-export-collection"
                >
                  <Download className="inline mr-2 h-4 w-4 text-neon-cyan" />
                  Export Collection
                </button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-8">
            <div className="grid gap-6">
              {filteredApis.map((api) => (
                <ApiCard
                  key={api.id}
                  api={api}
                  onResponse={handleApiResponse}
                  onConfigure={() => handleConfigureApi(api.id)}
                />
              ))}
            </div>
            
            {filteredApis.length === 0 && (
              <div className="text-center py-12">
                <p className="text-muted-foreground text-lg">
                  No APIs found matching your criteria.
                </p>
              </div>
            )}
          </div>
        </div>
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

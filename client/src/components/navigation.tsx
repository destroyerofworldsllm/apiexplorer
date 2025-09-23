import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Bolt, 
  Home, 
  Globe, 
  Wrench, 
  BookOpen, 
  ChevronDown,
  Terminal
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navigation() {
  const [location] = useLocation();

  const isActive = (path: string) => location === path;

  return (
    <header className="sticky top-0 z-50 glass-card border-b border-border/50">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/">
              <div className="text-3xl font-bold neon-text text-primary cursor-pointer hover:text-neon-cyan transition-colors">
                <Bolt className="inline mr-2" />
                API Playground
              </div>
            </Link>
            <Badge variant="secondary" className="text-neon-cyan bg-card">
              v2.1.0
            </Badge>
          </div>
          
          <nav className="hidden md:flex items-center space-x-6">
            <Link href="/">
              <Button 
                variant={isActive("/") ? "default" : "ghost"}
                className={isActive("/") ? "api-button text-white" : "text-foreground hover:text-neon-cyan"}
                data-testid="nav-home"
              >
                <Home className="mr-2 h-4 w-4" />
                Home
              </Button>
            </Link>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost"
                  className="text-foreground hover:text-neon-cyan"
                  data-testid="nav-apis-dropdown"
                >
                  <Globe className="mr-2 h-4 w-4" />
                  APIs
                  <ChevronDown className="ml-1 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="glass-card border-border/50">
                <DropdownMenuItem disabled>
                  <span className="flex items-center w-full text-muted-foreground">
                    Featured APIs (Coming Soon)
                  </span>
                </DropdownMenuItem>
                <DropdownMenuItem disabled>
                  <span className="flex items-center w-full text-muted-foreground">
                    Browse Categories (Coming Soon)
                  </span>
                </DropdownMenuItem>
                <DropdownMenuItem disabled>
                  <span className="flex items-center w-full text-muted-foreground">
                    Newest APIs (Coming Soon)
                  </span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost"
                  className="text-foreground hover:text-neon-cyan"
                  data-testid="nav-tools-dropdown"
                >
                  <Wrench className="mr-2 h-4 w-4" />
                  Developer Tools
                  <ChevronDown className="ml-1 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="glass-card border-border/50">
                <DropdownMenuItem>
                  <Link href="/tools/curl" className="flex items-center w-full" data-testid="nav-tools-curl">
                    <Terminal className="mr-2 h-4 w-4" />
                    cURL Builder
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem disabled>
                  <span className="flex items-center w-full text-muted-foreground">
                    JSON Converter (Coming Soon)
                  </span>
                </DropdownMenuItem>
                <DropdownMenuItem disabled>
                  <span className="flex items-center w-full text-muted-foreground">
                    API Tester (Coming Soon)
                  </span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button 
              variant="ghost"
              disabled
              className="text-muted-foreground cursor-not-allowed"
              data-testid="nav-learn"
            >
              <BookOpen className="mr-2 h-4 w-4" />
              Learn (Coming Soon)
            </Button>
          </nav>

          <Button variant="ghost" className="md:hidden" data-testid="button-mobile-menu">
            <i className="fas fa-bars text-xl"></i>
          </Button>
        </div>
      </div>
    </header>
  );
}
import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Globe, Wrench, Zap, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CarouselSlide {
  id: string;
  title: string;
  content: string;
  icon: any;
  gradient: string;
}

const slides: CarouselSlide[] = [
  {
    id: "what-are-apis",
    title: "What are APIs?",
    content: "APIs (Application Programming Interfaces) are the bridges that connect different software applications. Think of them as digital messengers that allow apps to talk to each other, share data, and work together seamlessly. From social media feeds to weather updates, APIs power the connected world around us.",
    icon: Globe,
    gradient: "from-neon-purple to-neon-cyan"
  },
  {
    id: "free-services",
    title: "Free Data Services",
    content: "Explore thousands of completely free APIs that provide real-time data on everything from weather and news to cryptocurrency and cat facts! Many services offer generous free tiers, while others provide API keys at no cost. Perfect for learning, prototyping, and building amazing projects.",
    icon: Zap,
    gradient: "from-neon-cyan to-neon-green"
  },
  {
    id: "developer-tools",
    title: "Developer Tools",
    content: "Professional developers use tools like cURL, Postman, Swagger, and various testing frameworks to build, test, and secure API endpoints. These tools help ensure APIs are reliable, fast, and secure before they're released to the world.",
    icon: Wrench,
    gradient: "from-neon-green to-neon-pink"
  },
  {
    id: "getting-started",
    title: "Getting Started",
    content: "Jump right in! Use our intuitive interface to explore pre-configured APIs, test endpoints with one click, and see real responses. No coding required - we've made API exploration fun and accessible for everyone, from curious beginners to seasoned developers.",
    icon: BookOpen,
    gradient: "from-neon-pink to-neon-purple"
  }
];

export function EducationalCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  useEffect(() => {
    if (!isAutoPlaying) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying]);

  // Resume auto-play after user interaction
  useEffect(() => {
    if (isAutoPlaying) return;

    const resumeTimer = setTimeout(() => {
      setIsAutoPlaying(true);
    }, 8000); // Resume auto-play after 8 seconds of inactivity

    return () => clearTimeout(resumeTimer);
  }, [isAutoPlaying]); // Removed currentSlide dependency to prevent conflicts

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
    setIsAutoPlaying(false);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    setIsAutoPlaying(false);
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
    setIsAutoPlaying(false);
  };

  const currentSlideData = slides[currentSlide];
  const Icon = currentSlideData.icon;

  return (
    <section className="mb-12">
      <div className="relative overflow-hidden glass-card rounded-2xl p-8 min-h-[280px]">
        {/* Slide Content */}
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className={`p-3 rounded-full bg-gradient-to-r ${currentSlideData.gradient} bg-opacity-20`}>
                <Icon className="h-8 w-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold neon-text text-white">
                {currentSlideData.title}
              </h2>
            </div>
            
            {/* Navigation Controls */}
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={prevSlide}
                className="hover:bg-white/10"
                data-testid="carousel-prev"
              >
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={nextSlide}
                className="hover:bg-white/10"
                data-testid="carousel-next"
              >
                <ChevronRight className="h-5 w-5" />
              </Button>
            </div>
          </div>

          <p className="text-lg text-gray-200 leading-relaxed max-w-4xl">
            {currentSlideData.content}
          </p>
        </div>

        {/* Background Gradient */}
        <div 
          className={`absolute inset-0 bg-gradient-to-r ${currentSlideData.gradient} opacity-10 transition-all duration-700 ease-in-out`}
        />

        {/* Slide Indicators */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2 z-10" role="tablist">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentSlide
                  ? "bg-white scale-125"
                  : "bg-white/40 hover:bg-white/60"
              }`}
              role="tab"
              aria-selected={index === currentSlide}
              aria-label={`Go to slide ${index + 1}: ${slides[index].title}`}
              data-testid={`carousel-indicator-${index}`}
            />
          ))}
        </div>

        {/* Auto-play indicator */}
        {isAutoPlaying && (
          <div className="absolute top-4 right-4 z-10">
            <div className="flex items-center space-x-2 text-sm text-gray-300">
              <div className="w-2 h-2 bg-neon-green rounded-full animate-pulse"></div>
              <span>Auto-playing</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
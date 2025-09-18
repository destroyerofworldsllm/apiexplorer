# API Explorer Application

## Overview

This is a full-stack API exploration and testing application built with React frontend and Express.js backend. The application allows users to discover, configure, and interact with various APIs through an intuitive interface. Users can execute API calls, view responses, and manage API configurations with support for different authentication methods. The system includes pre-seeded data for popular APIs like GitHub and provides a comprehensive API management experience.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety
- **Routing**: Wouter for client-side routing with simple route definitions
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Framework**: Radix UI components with shadcn/ui design system for consistent, accessible components
- **Styling**: Tailwind CSS with custom CSS variables for theming, featuring a dark neon-themed design
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules for modern JavaScript features
- **API Pattern**: RESTful API design with clear endpoint structure
- **Request Handling**: Express middleware for JSON parsing and request logging
- **Error Management**: Centralized error handling middleware with proper HTTP status codes
- **Development Server**: Vite integration for hot module replacement and unified development experience

### Data Storage Solutions
- **Primary Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Connection**: Neon Database serverless PostgreSQL for cloud-native data storage
- **Schema Management**: Drizzle Kit for database migrations and schema evolution
- **Development Storage**: In-memory storage with MemStorage class for development and testing
- **Data Models**: Comprehensive schemas for API configurations, responses, and execution history

### Authentication and Authorization Mechanisms
- **API Configuration Auth**: Support for multiple authentication types including API keys, bearer tokens, and basic authentication
- **Session Management**: Express sessions with PostgreSQL session store using connect-pg-simple
- **Security Headers**: Custom header support for API authentication
- **Flexible Auth Config**: JSON-based authentication configuration storage for different API requirements

### External Dependencies
- **Database**: Neon Database (PostgreSQL) for persistent data storage
- **UI Components**: Radix UI primitives for accessible, unstyled components
- **HTTP Client**: Axios for external API requests with comprehensive error handling
- **Form Management**: React Hook Form with Zod validation for type-safe form handling
- **Development Tools**: 
  - Replit-specific plugins for development environment integration
  - ESBuild for fast TypeScript compilation
  - PostCSS with Autoprefixer for CSS processing

### Key Design Decisions

**Monorepo Structure**: The application uses a monorepo approach with shared TypeScript schemas between frontend and backend, enabling type safety across the full stack and reducing code duplication.

**Component Architecture**: The frontend employs a modular component structure with reusable UI components, custom hooks for business logic, and clear separation between presentation and data management layers.

**Database Strategy**: Drizzle ORM was chosen over Prisma for its lightweight nature and better TypeScript integration, with PostgreSQL providing robust relational data capabilities for API configuration management.

**State Management Approach**: TanStack Query handles all server state management, providing caching, background updates, and optimistic updates, while local component state manages UI-specific concerns.

**API Design Philosophy**: The backend follows REST conventions with clear resource-based URLs, proper HTTP methods, and consistent JSON responses, making it easy to understand and maintain.

**Development Experience**: The integration of Vite with Express provides a seamless development experience with hot reloading for both frontend and backend changes, while TypeScript ensures type safety throughout the application.
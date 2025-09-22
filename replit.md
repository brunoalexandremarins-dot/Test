# Sistema de Gestão (Management System)

## Overview

Sistema de Gestão is a full-stack business management application built with React, Express, and PostgreSQL. The application provides a comprehensive dashboard for managing products, clients, and budgets with a clean, modern interface using shadcn/ui components. It features user authentication, CRUD operations for business entities, and a responsive design optimized for both desktop and mobile use.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components built on top of Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation
- **Design System**: New York style variant from shadcn/ui with neutral base colors

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Validation**: Zod schemas for runtime type validation
- **Session Management**: In-memory storage for development (MemStorage class)
- **API Design**: RESTful endpoints with consistent error handling

### Database Schema
- **Users Table**: Authentication with username/password
- **Products Table**: Product management with name, category, price, stock tracking
- **Clients Table**: Customer information with contact details
- **Budgets Table**: Budget/quote management linked to clients with status tracking
- **Database**: PostgreSQL with UUID primary keys and timestamp tracking

### Authentication & Authorization
- **Strategy**: Simple username/password authentication
- **Storage**: Browser localStorage for session persistence
- **Demo Credentials**: admin@demo.com / admin123
- **Session Management**: Client-side token storage with automatic logout

### Development Environment
- **Monorepo Structure**: Client and server code in separate directories with shared schema
- **Hot Reload**: Vite dev server with Express backend proxy
- **Type Safety**: Shared TypeScript types between client and server
- **Path Aliases**: Configured for clean imports (@, @shared, @assets)
- **Error Handling**: Runtime error overlay for development

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless**: Neon PostgreSQL serverless driver
- **drizzle-orm**: Type-safe ORM for database operations
- **drizzle-kit**: Database migration and schema management tools

### UI Component Libraries
- **@radix-ui/***: Comprehensive set of unstyled, accessible UI primitives
- **@tanstack/react-query**: Server state management and caching
- **react-hook-form**: Form state management and validation
- **@hookform/resolvers**: Zod integration for form validation

### Styling and Design
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Component variant system
- **clsx**: Conditional className utility
- **lucide-react**: Modern icon library

### Development Tools
- **tsx**: TypeScript execution for Node.js development
- **esbuild**: Fast JavaScript bundler for production builds
- **vite**: Frontend build tool with hot module replacement
- **@replit/vite-plugin-***: Replit-specific development enhancements

### Utility Libraries
- **wouter**: Lightweight React router
- **date-fns**: Modern date utility library
- **nanoid**: URL-safe unique ID generator
- **cmdk**: Command palette component
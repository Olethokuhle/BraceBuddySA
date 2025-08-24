# Braces Support Application

## Overview

This is a South African-focused braces support application designed to provide AI-powered assistance for orthodontic issues. The application serves rural communities with offline-first functionality, cultural context awareness, and multilingual support planning. Users can submit queries about braces-related problems and receive intelligent responses with severity assessment and culturally relevant advice.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React + TypeScript SPA**: Built with Vite for fast development and optimized builds
- **shadcn/ui Design System**: Comprehensive UI component library using Radix UI primitives and Tailwind CSS
- **Wouter Router**: Lightweight client-side routing solution
- **React Query**: Data fetching and state management with caching and background updates
- **Offline-First Design**: PWA-ready architecture with local storage fallbacks for rural connectivity

### Backend Architecture
- **Express.js REST API**: Lightweight Node.js server with TypeScript
- **Layered Architecture**: Clear separation between Business, Application, Data, and Technology layers
- **In-Memory Storage**: Development-focused storage with planned PostgreSQL migration
- **Session-Based State**: Express sessions with PostgreSQL store integration
- **API-First Design**: RESTful endpoints for query management and user interactions

### Data Storage Solutions
- **Drizzle ORM**: Type-safe database operations with PostgreSQL dialect
- **Neon Database**: Cloud PostgreSQL provider for production deployments
- **Local Firestore**: Offline-first client-side storage for rural users
- **Schema Validation**: Zod-based runtime type checking and validation

### AI Integration
- **Google Gemini AI**: Primary AI service for intelligent response generation
- **Cultural Context Engine**: South African-specific food and cultural references
- **Severity Assessment**: Automated triage system for orthodontic issues
- **Multilingual Planning**: Framework for isiZulu, isiXhosa, and Afrikaans support

### Authentication & Authorization
- **Session-Based Auth**: Express sessions with secure cookie handling
- **User Management**: Basic username/password authentication system
- **Demo Mode**: Guest user support for immediate access

## External Dependencies

### Core Services
- **Neon Database**: PostgreSQL hosting with connection pooling
- **Google Gemini AI**: Natural language processing and response generation
- **Firebase/Firestore**: Offline-first client storage and real-time sync

### Development Tools
- **Vite**: Frontend build tool with HMR and optimizations
- **Drizzle Kit**: Database migration and schema management
- **ESBuild**: Server-side bundling for production builds

### UI/UX Libraries
- **Radix UI**: Accessible component primitives
- **Tailwind CSS**: Utility-first styling framework
- **Lucide React**: Icon library for consistent iconography
- **React Hook Form**: Form state management with validation

### Monitoring & Analytics
- **Replit Integration**: Development environment with cartographer plugin
- **Console Logging**: Structured logging for debugging and monitoring
- **Error Boundaries**: React error handling for graceful failures

### Cultural & Accessibility
- **South African Context**: Biltong, boerewors, and local food references
- **Rural Connectivity**: Offline mode indicators and data sync
- **Multilingual Framework**: Planned support for local languages
- **Mobile-First**: Responsive design optimized for mobile devices
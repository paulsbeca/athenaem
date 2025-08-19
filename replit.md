# The Athenaeum - Spiritual Academy Platform

## Overview

The Athenaeum is a mystical spiritual learning platform designed as a cosmic library-school. It features a dual-wing educational system - the Sanctum of Hidden Echoes (focused on memory, lineage, and ancestral wisdom) and the Orrery of Obscured Realms (focused on cosmic knowledge and future mapping). The platform provides course management, progress tracking, badges, certificates, and journal features with a mystical, cosmic-themed user interface.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management and caching
- **UI Components**: Radix UI primitives with shadcn/ui component library
- **Styling**: Tailwind CSS with custom mystical/cosmic color scheme and CSS variables
- **Forms**: React Hook Form with Zod validation via @hookform/resolvers

The frontend follows a page-based architecture with components organized into:
- Pages (landing, home, courses, progress, certificates, admin)
- Reusable components (CourseCard, ProgressCard, Navigation, etc.)
- UI components library with consistent theming

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Build System**: ESBuild for production bundling, TSX for development
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Authentication**: Replit OIDC-based authentication with Passport.js
- **Session Management**: Express sessions stored in PostgreSQL using connect-pg-simple
- **API Design**: RESTful API with standardized error handling and logging middleware

The backend implements a storage abstraction layer that handles:
- User management (required for Replit Auth)
- Course and lesson management
- Enrollment tracking with progress
- Badge and certificate systems
- Journal entries

### Database Schema Design
- **Users**: Core user profile with XP, level, and elemental path tracking
- **Courses**: Wing-based organization (sanctum/orrery) with prerequisite support
- **Lessons**: Hierarchical content structure within courses
- **Enrollments**: Progress tracking with status management
- **Badges**: Achievement system with wing-specific rewards
- **Certificates**: Automated certificate generation for completions
- **Journal Entries**: Personal reflection and learning documentation
- **Sessions**: Secure session storage for authentication

### Authentication & Authorization
- **Provider**: Replit OIDC integration with automatic user provisioning
- **Session Storage**: Database-backed sessions with configurable TTL
- **Security**: HTTP-only cookies, CSRF protection, secure session handling
- **User Flow**: Automatic redirect to login for unauthenticated requests

## External Dependencies

### Core Infrastructure
- **Database**: Neon PostgreSQL serverless database via @neondatabase/serverless
- **Authentication**: Replit OIDC system for user management
- **Session Store**: PostgreSQL-backed session storage

### Development Tools
- **Vite**: Frontend build tool with React plugin and development server
- **Drizzle Kit**: Database migrations and schema management
- **TypeScript**: Type safety across frontend and backend
- **ESBuild**: Production build optimization

### UI/UX Libraries
- **Radix UI**: Headless component primitives for accessibility
- **Tailwind CSS**: Utility-first styling with custom cosmic theme
- **Lucide React**: Icon system
- **React Hook Form + Zod**: Form handling with validation

### Data Management
- **TanStack Query**: Server state caching and synchronization
- **Date-fns**: Date manipulation utilities
- **Drizzle-Zod**: Schema validation integration

The system is designed to be easily deployable on Replit with automatic database provisioning and authentication setup. The mystical theming creates an immersive learning environment while maintaining modern web standards and accessibility.
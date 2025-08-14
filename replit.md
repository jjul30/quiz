# HTML Quiz Platform

## Overview

This is a full-stack HTML quiz application built with React, Express, and PostgreSQL. The platform supports two user roles: students who can take HTML quizzes and teachers who can monitor quiz attempts and results. The application features user authentication through Replit's OIDC system, a comprehensive quiz system with multiple-choice questions, and detailed analytics for tracking performance.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client is built using **React 18** with **TypeScript** and follows a component-based architecture:
- **Routing**: Uses `wouter` for lightweight client-side routing
- **State Management**: Leverages React Query (`@tanstack/react-query`) for server state management and caching
- **UI Framework**: Built with shadcn/ui components based on Radix UI primitives
- **Styling**: Uses Tailwind CSS with custom design tokens and CSS variables for theming
- **Build System**: Vite for fast development and optimized production builds

### Backend Architecture
The server follows a **REST API** pattern built with **Express.js**:
- **Authentication**: Implements Replit's OpenID Connect (OIDC) for user authentication
- **Session Management**: Uses PostgreSQL-based session storage with express-session
- **Database Layer**: Drizzle ORM for type-safe database operations
- **API Design**: RESTful endpoints for user management, quiz operations, and result tracking
- **Error Handling**: Centralized error handling middleware with structured error responses

### Data Storage Solutions
**PostgreSQL** database with Drizzle ORM providing:
- **User Management**: Stores user profiles, roles (student/teacher), and authentication data
- **Quiz System**: Question bank with multiple-choice questions, difficulty levels, and topics
- **Attempt Tracking**: Comprehensive quiz attempt records with answers, scores, and timing
- **Session Storage**: Persistent session management using connect-pg-simple

### Authentication and Authorization
- **OIDC Integration**: Uses Replit's identity provider for secure authentication
- **Role-Based Access**: Distinguishes between student and teacher roles with appropriate permissions
- **Session Management**: Secure, HTTP-only cookies with configurable TTL
- **Route Protection**: Middleware-based authentication checks for protected endpoints

### Database Schema Design
- **Users Table**: Core user information with role-based access control
- **Questions Table**: Structured quiz questions with metadata (difficulty, topic, correct answers)
- **Quiz Attempts Table**: Comprehensive attempt tracking with JSON storage for answers
- **Sessions Table**: Secure session persistence required by connect-pg-simple

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless**: PostgreSQL connection handling optimized for serverless environments
- **drizzle-orm**: Type-safe ORM with excellent TypeScript integration
- **express**: Web framework for the REST API backend
- **@tanstack/react-query**: Server state management and caching for the frontend

### Authentication Services
- **Replit OIDC**: External authentication provider integrated via openid-client
- **connect-pg-simple**: PostgreSQL-based session store for express-session

### UI and Styling
- **Radix UI**: Headless component primitives for accessible UI components
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **shadcn/ui**: Pre-built component library based on Radix UI and Tailwind

### Development Tools
- **Vite**: Fast build tool with Hot Module Replacement for development
- **TypeScript**: Static typing throughout the entire application stack
- **ESBuild**: Fast bundling for production server builds

### Database Infrastructure
- **PostgreSQL**: Primary database (configured for Neon serverless PostgreSQL)
- **Drizzle Kit**: Database migration and schema management tools
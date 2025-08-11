# Copilot Instructions for ConseilIA

<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

## Project Overview
ConseilIA is a virtual AI consulting platform that provides structured diagnostics, scoring, and action plans for businesses in their AI transformation journey.

## Architecture Guidelines
- **Modular Architecture**: Each feature (diagnostic, planning, admin, benchmarks) should be independent
- **TypeScript**: Use strict TypeScript throughout the project
- **Component-based**: Follow React best practices with reusable components
- **Database First**: Design around the Supabase schema and RLS policies

## Technology Stack
- **Frontend**: Next.js 14+ with App Router, React, TypeScript
- **Styling**: Tailwind CSS with ShadCN UI components
- **Backend**: Next.js API routes with Supabase
- **Database**: Supabase (PostgreSQL) with Row Level Security
- **Authentication**: Supabase Auth with OAuth providers
- **Forms**: react-hook-form with zod validation
- **Animations**: framer-motion
- **Internationalization**: next-intl

## Code Standards
- Use functional components with hooks
- Implement proper TypeScript interfaces for all data structures
- Follow the principle of least privilege for database access
- Use Supabase RLS for data security
- Implement proper error handling and loading states
- Use server components where possible for better performance

## Key Features to Implement
1. **Authentication System**: Multi-role auth with Supabase
2. **Dynamic Questionnaires**: Configurable forms per industry sector
3. **Scoring Engine**: Weighted calculations with gap analysis
4. **Recommendation System**: AI-powered action plan generation
5. **Admin Panel**: Full CRUD for questionnaires and configuration
6. **Dashboard**: Interactive charts and progress tracking
7. **Multi-tenant**: Sector-specific content and benchmarks

## Database Design Principles
- Normalize data appropriately
- Use foreign keys and constraints
- Implement proper indexing
- Design for scalability and performance
- Use Supabase RLS for security

## Security Considerations
- Implement Row Level Security policies
- Validate all inputs on both client and server
- Use proper authentication checks
- Sanitize user-generated content
- Follow OWASP security guidelines

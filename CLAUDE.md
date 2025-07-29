# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

```bash
# Development server (runs on port 3000)
npm run dev

# Production build with TypeScript compilation
npm run build

# ESLint code linting
npm run lint

# Preview production build
npm run preview
```

## Architecture Overview

### Tech Stack
- **Frontend**: React 18 + TypeScript with Vite build tool
- **Styling**: Tailwind CSS with custom design system
- **Routing**: React Router DOM v6 with protected routes
- **State Management**: Zustand for auth state, React Query for server state
- **Backend**: Supabase (PostgreSQL + Auth + Real-time)
- **Forms**: React Hook Form + Zod validation
- **Notifications**: React Hot Toast

### Core Architecture

#### Authentication Flow
- Uses Supabase Auth with email/password and Google OAuth
- Auth state managed by Zustand store (`src/stores/authStore.ts`)
- Protected routes use `ProtectedRoute` component that checks auth state
- Auto-initialization and auth state listener set up in auth store
- Profile data stored as JSONB in Supabase users table

#### Routing Structure
```
/ - Landing page (public)
/login - Login page (public)
/register - Register page (public)
/dashboard - Main app dashboard (protected)
/meal-builder - Meal creation interface (protected)
/profile - User profile management (protected)
```

#### Database Schema
Tables defined in `src/lib/supabase.ts`:
- `users` - User profiles with JSONB profile data
- `foods` - Food items with nutritional info per 100g
- `meals` - User meals with totals
- `meal_ingredients` - Junction table for meal-food relationships

#### State Management
- **Auth State**: Zustand store with Supabase integration
- **Server State**: React Query for data fetching/caching
- **Local State**: React hooks and custom hooks like `useMealBuilder`

### Key Custom Hooks

#### `useMealBuilder` (`src/hooks/useMealBuilder.ts`)
Central hook for meal creation functionality:
- Manages selected ingredients and quantities
- Calculates real-time nutritional totals
- Handles meal saving to Supabase
- Provides pre-defined food categories with nutritional data

### Design System

#### Colors (Tailwind config)
- Primary: Blue gradient (#3498db)
- Secondary: Dark blue-gray (#2c3e50)
- Success: Green (#27ae60)
- Warning: Orange (#f39c12)
- Error: Red (#e74c3c)

#### Custom Animations
- `fade-in`, `slide-up`, `scale-in` with custom keyframes
- Custom shadow utilities: `soft`, `medium`, `large`

### Environment Variables
Required in `.env.local`:
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

### Code Conventions
- TypeScript strict mode enabled
- ESLint configured for React/TypeScript
- Components use function declarations
- Consistent file naming: PascalCase for components, camelCase for utilities
- Database operations use Supabase client directly (no abstraction layer yet)
- Error handling with try/catch and user-friendly messages via toast notifications

### Development Notes
- Vite dev server runs on port 3000 with auto-open
- Source maps enabled in production builds
- Hot module replacement configured for auth subscription cleanup
- React Query configured with minimal retries and no window focus refetch
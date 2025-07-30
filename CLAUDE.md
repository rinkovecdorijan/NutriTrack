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
- **AI Integration**: OpenAI GPT-4 + Vision API for meal planning and recipe generation
- **Forms**: React Hook Form + Zod validation
- **Notifications**: React Hot Toast

### App Architecture: Smart Meal Planning with AI

#### Core Application Structure (3-Tab Design)

**1. Plan Tab - Intelligent Meal Planning**
- **Traditional Planning Mode**: Netflix-style meal suggestions with AI-powered preference learning
- **"What I Have" Mode**: 5-step wizard using camera/photo upload for ingredient detection
- Calendar/schedule view for meal planning (week/month views)
- AI-generated meal plans based on user goals and available ingredients
- Shopping list generation from finalized meal plans

**2. Dashboard Tab - Progress & Health Tracking** 
- Real-time meal completion tracking and adherence statistics
- Integration with health/step tracking APIs (Apple Health, Google Fit)
- Weekly/monthly progress visualization and goal tracking
- Achievement system with badges for completing meal plans
- Nutritional progress toward user-defined health goals

**3. Meals Tab - Progressive Cooking Experience**
- Current meal focus with auto-progression (breakfast → lunch → dinner)
- OpenAI-generated recipes from meal ingredients
- Time-aware meal suggestions based on time of day
- Quick actions: mark complete, skip meal, swap meal options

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
/dashboard - 3-tab app interface (protected)
```

#### Enhanced Database Schema
Tables defined in `src/lib/supabase.ts`:
- `users` - User profiles with JSONB profile data and meal preferences
- `foods` - Food items with nutritional info per 100g
- `meals` - Individual meals with totals and recipe instructions
- `meal_ingredients` - Junction table for meal-food relationships
- `meal_plans` - Weekly/monthly meal plan containers
- `meal_plan_items` - Junction table linking plans to specific meals and days
- `user_preferences` - AI learning data for meal suggestions (likes/dislikes)
- `shopping_lists` - Generated ingredient lists from meal plans

#### State Management
- **Auth State**: Zustand store with Supabase integration
- **Server State**: React Query for data fetching/caching
- **Meal Planning State**: Custom hooks for plan management and AI integration
- **Local State**: React hooks for UI state and form management

### Key Custom Hooks

#### `useMealBuilder` (`src/hooks/useMealBuilder.ts`)
Central hook for meal creation functionality:
- Manages selected ingredients and quantities
- Calculates real-time nutritional totals
- Handles meal saving to Supabase
- Provides pre-defined food categories with nutritional data

#### `useMealPlanner` (New - To be implemented)
AI-powered meal planning hook:
- Integrates with OpenAI API for meal suggestions
- Manages user preference learning (Netflix-style thumbs up/down)
- Handles meal plan generation and scheduling
- Provides ingredient-based meal suggestions

#### `useIngredientDetection` (New - To be implemented)
Camera and AI-powered ingredient detection:
- Handles camera/photo upload functionality
- Integrates with OpenAI Vision API for ingredient recognition
- Manages the 5-step wizard workflow
- Provides goal-based meal filtering

#### `useRecipeGenerator` (New - To be implemented)
OpenAI recipe generation hook:
- Generates cooking instructions from meal ingredients
- Provides prep time, cook time, and difficulty estimates
- Handles recipe caching to avoid repeated API calls
- Manages recipe customization based on dietary restrictions

### AI Integration Architecture

#### OpenAI API Integration
- **GPT-4**: Meal planning, recipe generation, preference learning
- **Vision API**: Ingredient detection from photos
- **Prompt Engineering**: Structured prompts for consistent meal suggestions
- **Response Caching**: Store generated content to reduce API costs

#### Meal Planning Intelligence
- **Preference Learning**: Track user likes/dislikes to improve suggestions
- **Goal-Based Planning**: High protein, low carb, quick meals, etc.
- **Ingredient Optimization**: Use available ingredients to reduce food waste
- **Nutritional Balance**: Ensure meal plans meet user's health goals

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
VITE_OPENAI_API_KEY=your_openai_api_key
```

### Code Conventions
- TypeScript strict mode enabled
- ESLint configured for React/TypeScript
- Components use function declarations
- Consistent file naming: PascalCase for components, camelCase for utilities
- Database operations use Supabase client directly (no abstraction layer yet)
- Error handling with try/catch and user-friendly messages via toast notifications
- AI API calls wrapped in error handling with fallback content

### Development Notes
- Vite dev server runs on port 3000 with auto-open
- Source maps enabled in production builds
- Hot module replacement configured for auth subscription cleanup
- React Query configured with minimal retries and no window focus refetch
- OpenAI API rate limiting and error handling implemented
- Camera/photo upload functionality tested across devices
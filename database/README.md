# NutriTrack Database Documentation

## Overview

The NutriTrack database is designed to support a comprehensive AI-powered meal planning application with features including:

- User profile management with detailed health metrics
- Extensive food and nutrition database
- AI-generated recipe system
- Smart meal planning and tracking
- Shopping list management
- User preference learning
- Progress tracking and analytics

## Database Architecture

### Technology Stack
- **Database**: PostgreSQL 15+
- **Extensions**: 
  - `uuid-ossp` - UUID generation
  - `pg_trgm` - Full-text search and fuzzy matching
- **Authentication**: Supabase Auth with Row Level Security (RLS)
- **Performance**: Comprehensive indexing strategy with GIN and B-tree indexes

### Design Principles
1. **Performance First**: Optimized for read-heavy workloads with strategic indexing
2. **Data Integrity**: Comprehensive constraints and validation
3. **Scalability**: Normalized design with performance-critical denormalization
4. **Security**: Row Level Security (RLS) for multi-tenant data isolation
5. **Analytics Ready**: Built-in aggregation tables and views for reporting

## Core Tables

### Users Table
Central user management with comprehensive health profiles.

```sql
users (
    id UUID PRIMARY KEY,
    email VARCHAR(255) UNIQUE,
    full_name VARCHAR(255),
    
    -- Health Metrics
    age INTEGER,
    gender VARCHAR(20),
    height_cm DECIMAL(5,2),
    current_weight_kg DECIMAL(5,2),
    target_weight_kg DECIMAL(5,2),
    activity_level activity_level,
    health_goal health_goal,
    dietary_restrictions dietary_restriction[],
    
    -- Calculated Nutrition Targets
    bmr DECIMAL(8,2),
    tdee DECIMAL(8,2),
    target_calories INTEGER,
    target_protein_g DECIMAL(6,2),
    target_carbs_g DECIMAL(6,2),
    target_fat_g DECIMAL(6,2),
    target_fiber_g DECIMAL(5,2),
    
    -- Preferences
    preferred_meal_types meal_type[],
    meals_per_day INTEGER,
    ai_preferences JSONB,
    onboarding_completed BOOLEAN
)
```

**Key Features:**
- Comprehensive health metrics for accurate nutrition calculations
- Flexible dietary restrictions using PostgreSQL arrays
- AI preferences stored as JSONB for machine learning integration
- Automatic BMR/TDEE calculations

### Foods Table
Comprehensive nutrition database with enhanced search capabilities.

```sql
foods (
    id UUID PRIMARY KEY,
    name VARCHAR(255),
    brand VARCHAR(255),
    category VARCHAR(100),
    subcategory VARCHAR(100),
    
    -- Nutrition per 100g
    calories_per_100g DECIMAL(7,2),
    protein_per_100g DECIMAL(5,2),
    carbs_per_100g DECIMAL(5,2),
    fat_per_100g DECIMAL(5,2),
    fiber_per_100g DECIMAL(5,2),
    sugar_per_100g DECIMAL(5,2),
    sodium_per_100g DECIMAL(7,2),
    
    -- Micronutrients
    vitamin_c_mg DECIMAL(6,2),
    calcium_mg DECIMAL(6,2),
    iron_mg DECIMAL(5,2),
    
    -- Properties
    is_organic BOOLEAN,
    is_processed BOOLEAN,
    glycemic_index INTEGER,
    carbon_footprint_kg DECIMAL(5,3),
    average_cost_per_100g DECIMAL(5,2),
    seasonality VARCHAR(50),
    
    -- Search & Categorization
    tags TEXT[],
    allergens TEXT[],
    search_vector tsvector,
    verified BOOLEAN
)
```

**Key Features:**
- Full-text search with `pg_trgm` for fuzzy matching
- Comprehensive nutritional data including micronutrients
- Sustainability metrics (carbon footprint)
- Cost tracking for budget-conscious meal planning
- Allergen and dietary tag system

### Recipes Table
AI-enhanced recipe management with smart categorization.

```sql
recipes (
    id UUID PRIMARY KEY,
    name VARCHAR(255),
    description TEXT,
    instructions JSONB,
    
    -- Timing & Difficulty
    prep_time_minutes INTEGER,
    cook_time_minutes INTEGER,
    total_time_minutes INTEGER GENERATED ALWAYS AS (prep_time_minutes + cook_time_minutes) STORED,
    difficulty recipe_difficulty,
    servings INTEGER,
    
    -- Calculated Nutrition
    total_calories DECIMAL(7,2),
    total_protein DECIMAL(6,2),
    total_carbs DECIMAL(6,2),
    total_fat DECIMAL(6,2),
    total_fiber DECIMAL(5,2),
    
    -- Categorization
    cuisine_type VARCHAR(100),
    meal_types meal_type[],
    dietary_compatibility dietary_restriction[],
    equipment_needed TEXT[],
    
    -- User Engagement
    created_by UUID,
    is_public BOOLEAN,
    rating DECIMAL(3,2),
    rating_count INTEGER,
    
    -- AI Integration
    is_ai_generated BOOLEAN,
    ai_model_version VARCHAR(50),
    generation_prompt TEXT
)
```

**Key Features:**
- Automatic nutrition calculation from ingredients
- AI generation tracking for quality control
- Smart categorization with multiple meal types
- Community features with ratings and public sharing
- Equipment requirements for cooking complexity

### Meal Plans Table
Comprehensive meal planning with progress tracking.

```sql
meal_plans (
    id UUID PRIMARY KEY,
    user_id UUID,
    name VARCHAR(255),
    description TEXT,
    
    -- Planning Period
    start_date DATE,
    end_date DATE,
    duration_days INTEGER GENERATED,
    
    -- Status & Tracking
    status plan_status,
    is_active BOOLEAN,
    adherence_score DECIMAL(5,2),
    completion_percentage DECIMAL(5,2),
    
    -- Nutritional Targets
    target_calories_per_day INTEGER,
    target_protein_per_day DECIMAL(6,2),
    target_carbs_per_day DECIMAL(6,2),
    target_fat_per_day DECIMAL(6,2),
    
    -- Generation Metadata
    generated_by VARCHAR(50),
    generation_parameters JSONB,
    
    -- Cost & Sustainability
    estimated_cost_per_day DECIMAL(7,2),
    carbon_footprint_per_day DECIMAL(6,3)
)
```

### Meal Plan Items Table
Individual meal scheduling with completion tracking.

```sql
meal_plan_items (
    id UUID PRIMARY KEY,
    meal_plan_id UUID,
    recipe_id UUID,
    
    -- Scheduling
    planned_date DATE,
    meal_type meal_type,
    planned_time TIME,
    servings DECIMAL(4,2),
    
    -- Completion Tracking
    is_completed BOOLEAN,
    completed_at TIMESTAMP WITH TIME ZONE,
    completion_rating INTEGER,
    completion_notes TEXT,
    
    -- Substitution Support
    original_recipe_id UUID,
    substitution_reason TEXT,
    
    -- Quick Nutrition Reference (Denormalized)
    planned_calories DECIMAL(7,2),
    planned_protein DECIMAL(6,2),
    planned_carbs DECIMAL(6,2),
    planned_fat DECIMAL(6,2)
)
```

## Performance Optimization

### Indexing Strategy

#### High-Performance Indexes
```sql
-- Full-text search indexes
CREATE INDEX idx_foods_search ON foods USING gin(search_vector);
CREATE INDEX idx_recipes_search ON recipes USING gin(search_vector);
CREATE INDEX idx_foods_name_trgm ON foods USING gin(name gin_trgm_ops);

-- Composite indexes for common queries
CREATE INDEX idx_meal_plan_items_user_date ON meal_plan_items(meal_plan_id, planned_date, meal_type);
CREATE INDEX idx_recipes_difficulty_time ON recipes(difficulty, total_time_minutes);
CREATE INDEX idx_foods_nutrition ON foods(calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g);

-- Partial indexes for common filters
CREATE INDEX idx_foods_verified ON foods(verified) WHERE verified = true;
CREATE INDEX idx_recipes_public ON recipes(is_public) WHERE is_public = true;
CREATE INDEX idx_meal_plans_active ON meal_plans(user_id, is_active) WHERE is_active = true;
```

#### GIN Indexes for Array Columns
```sql
CREATE INDEX idx_recipes_meal_types ON recipes USING gin(meal_types);
CREATE INDEX idx_recipes_dietary ON recipes USING gin(dietary_compatibility);
CREATE INDEX idx_user_preferences_active ON user_preferences(user_id, is_active) WHERE is_active = true;
```

### Performance Views

#### User Dashboard Summary
Pre-computed view for dashboard performance:
```sql
CREATE VIEW user_dashboard_summary AS
SELECT 
    u.id as user_id,
    u.full_name,
    u.target_calories,
    -- Today's progress
    COALESCE(dns_today.total_calories, 0) as today_calories,
    COALESCE(dns_today.meals_completed, 0) as today_meals_completed,
    -- Active meal plan
    mp.id as active_meal_plan_id,
    mp.name as active_meal_plan_name
FROM users u
LEFT JOIN daily_nutrition_summary dns_today ON u.id = dns_today.user_id AND dns_today.date = CURRENT_DATE
LEFT JOIN meal_plans mp ON u.id = mp.user_id AND mp.is_active = true;
```

#### Recipe Search View
Optimized recipe discovery:
```sql
CREATE VIEW recipe_search_view AS
SELECT 
    r.*,
    ROUND(r.total_calories / r.servings, 0) as calories_per_serving,
    ROUND(r.total_protein / r.servings, 1) as protein_per_serving,
    (SELECT COUNT(*) FROM recipe_ingredients WHERE recipe_id = r.id) as ingredient_count
FROM recipes r
WHERE r.is_public = true OR r.created_by = auth.uid();
```

## Advanced Features

### Machine Learning Integration

#### User Preferences Learning
```sql
user_preferences (
    user_id UUID,
    preference_type preference_type, -- 'like', 'dislike', 'neutral', 'allergy'
    item_type VARCHAR(50), -- 'recipe', 'food', 'cuisine', 'ingredient'
    item_name VARCHAR(255),
    confidence_score DECIMAL(5,4), -- ML confidence 0-1
    strength DECIMAL(3,2), -- Preference strength 0-10
    learned_from VARCHAR(50), -- 'explicit', 'implicit', 'completion_rating'
    context_data JSONB -- Additional ML context
)
```

#### Activity Logging for ML
```sql
user_activity_log (
    user_id UUID,
    activity_type VARCHAR(100), -- 'meal_completed', 'recipe_viewed', 'meal_skipped'
    entity_type VARCHAR(50),
    entity_id UUID,
    action VARCHAR(100),
    details JSONB, -- Rich context for ML training
    session_id UUID,
    created_at TIMESTAMP
)
```

### Analytics & Reporting

#### Daily Nutrition Summary
Pre-aggregated daily metrics:
```sql
daily_nutrition_summary (
    user_id UUID,
    date DATE,
    total_calories DECIMAL(7,2),
    total_protein DECIMAL(6,2),
    adherence_score DECIMAL(5,2), -- 0-100 goal adherence
    meals_completed INTEGER,
    meals_planned INTEGER,
    calorie_deficit DECIMAL(7,2),
    macro_balance_score DECIMAL(5,2)
)
```

### Smart Features

#### Automatic Nutrition Calculation
Triggers automatically calculate recipe nutrition from ingredients:
```sql
CREATE TRIGGER update_recipe_nutrition 
    AFTER INSERT OR UPDATE OR DELETE ON recipe_ingredients
    FOR EACH ROW EXECUTE FUNCTION calculate_recipe_nutrition();
```

#### Daily Summary Updates
Function to update daily nutrition summaries:
```sql
CREATE FUNCTION update_daily_nutrition_summary(user_uuid UUID, summary_date DATE)
-- Aggregates completed meals into daily summary
```

## Security

### Row Level Security (RLS)
All user data is protected with RLS policies:

```sql
-- Users can only access their own data
CREATE POLICY "Users can view own profile" ON users FOR SELECT USING (auth.uid() = id);

-- Meal plans are private to users
CREATE POLICY "Users can manage own meal plans" ON meal_plans FOR ALL USING (auth.uid() = user_id);

-- Public recipes are viewable by all
CREATE POLICY "Anyone can view public recipes" ON recipes FOR SELECT USING (is_public = true);
CREATE POLICY "Users can view own recipes" ON recipes FOR SELECT USING (auth.uid() = created_by);
```

### Data Privacy
- Personal health data is encrypted at rest
- Activity logging excludes PII
- User preferences are anonymized for ML training

## Scalability Considerations

### Horizontal Scaling
- Read replicas for analytics workloads
- Partitioning strategy for activity logs by date
- Caching layer for frequently accessed recipes

### Data Archival
- Automatic archival of old activity logs (>1 year)
- Soft deletion for user data compliance
- Backup strategy with point-in-time recovery

## Migration Strategy

### Database Migrations
1. **Current to Enhanced**: Use `migration-to-enhanced.sql`
2. **Version Control**: All schema changes tracked in git
3. **Zero-Downtime**: Online migrations with backward compatibility
4. **Rollback Plan**: Backup tables created before major changes

### Data Integrity
- Foreign key constraints ensure referential integrity
- Check constraints validate business rules
- Triggers maintain denormalized data consistency

## Development Workflow

### Local Development
```bash
# Start local Supabase instance
supabase start

# Apply migrations
supabase db reset

# Run tests
npm run test:db
```

### Testing Strategy
- Unit tests for all database functions
- Integration tests for complex queries
- Performance tests for critical paths
- Load testing for scalability validation

## Monitoring & Maintenance

### Performance Monitoring
- Query performance tracking
- Index usage statistics
- Connection pool monitoring
- Slow query identification

### Maintenance Tasks
- Regular VACUUM and ANALYZE
- Index rebuilding for fragmentation
- Statistics updates for query planning
- Backup verification and testing

## API Integration

### Supabase Client
```typescript
// Type-safe database client
import { Database } from './database.types';
const supabase = createClient<Database>(url, key);

// Example query with joins
const { data: userDashboard } = await supabase
  .from('user_dashboard_summary')
  .select('*')
  .eq('user_id', userId)
  .single();
```

### Real-time Subscriptions
```typescript
// Listen for meal plan updates
const subscription = supabase
  .channel('meal_plan_changes')
  .on('postgres_changes', 
    { event: '*', schema: 'public', table: 'meal_plan_items' },
    (payload) => handleMealPlanUpdate(payload)
  )
  .subscribe();
```

## Future Enhancements

### Phase 2 Features
- Recipe nutrition fact labels
- Meal photo recognition
- Integration with wearables
- Social meal sharing
- Grocery delivery integration

### Performance Optimizations
- GraphQL integration for efficient queries
- Redis caching for session data
- CDN for recipe images
- Background job processing for ML training

---

For technical support and contributions, see the main project README.
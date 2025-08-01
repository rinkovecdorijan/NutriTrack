-- NutriTrack Enhanced Database Schema
-- Optimized for performance, scalability, and data integrity

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Create custom types
CREATE TYPE activity_level AS ENUM ('sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extremely_active');
CREATE TYPE health_goal AS ENUM ('lose_weight', 'gain_weight', 'build_muscle', 'maintain_weight', 'improve_health');
CREATE TYPE meal_type AS ENUM ('breakfast', 'lunch', 'dinner', 'snack', 'pre_workout', 'post_workout');
CREATE TYPE dietary_restriction AS ENUM ('none', 'vegetarian', 'vegan', 'keto', 'paleo', 'gluten_free', 'dairy_free', 'low_carb', 'mediterranean');
CREATE TYPE preference_type AS ENUM ('like', 'dislike', 'neutral', 'allergy');
CREATE TYPE recipe_difficulty AS ENUM ('easy', 'medium', 'hard');
CREATE TYPE plan_status AS ENUM ('draft', 'active', 'completed', 'paused');

-- Enhanced Users table with comprehensive profile data
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_login TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    
    -- Enhanced profile data
    profile JSONB DEFAULT '{}',
    
    -- Health & Body Metrics
    age INTEGER CHECK (age > 0 AND age < 150),
    gender VARCHAR(20) CHECK (gender IN ('male', 'female', 'other')),
    height_cm DECIMAL(5,2) CHECK (height_cm > 0),
    current_weight_kg DECIMAL(5,2) CHECK (current_weight_kg > 0),
    target_weight_kg DECIMAL(5,2) CHECK (target_weight_kg > 0),
    activity_level activity_level DEFAULT 'moderately_active',
    health_goal health_goal DEFAULT 'maintain_weight',
    dietary_restrictions dietary_restriction[] DEFAULT '{}',
    
    -- Calculated values
    bmr DECIMAL(8,2), -- Basal Metabolic Rate
    tdee DECIMAL(8,2), -- Total Daily Energy Expenditure
    target_calories INTEGER CHECK (target_calories > 0),
    target_protein_g DECIMAL(6,2),
    target_carbs_g DECIMAL(6,2),
    target_fat_g DECIMAL(6,2),
    target_fiber_g DECIMAL(5,2),
    
    -- Preferences
    preferred_meal_types meal_type[] DEFAULT '{breakfast,lunch,dinner}',
    meals_per_day INTEGER DEFAULT 3 CHECK (meals_per_day BETWEEN 1 AND 6),
    
    -- AI/ML related fields
    ai_preferences JSONB DEFAULT '{}',
    onboarding_completed BOOLEAN DEFAULT false,
    
    CONSTRAINT valid_target_weight CHECK (target_weight_kg > 0)
);

-- Enhanced Foods table with comprehensive nutrition data
CREATE TABLE foods (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    brand VARCHAR(255),
    category VARCHAR(100) NOT NULL,
    subcategory VARCHAR(100),
    
    -- Nutrition per 100g
    calories_per_100g DECIMAL(7,2) NOT NULL CHECK (calories_per_100g >= 0),
    protein_per_100g DECIMAL(5,2) DEFAULT 0 CHECK (protein_per_100g >= 0),
    carbs_per_100g DECIMAL(5,2) DEFAULT 0 CHECK (carbs_per_100g >= 0),
    fat_per_100g DECIMAL(5,2) DEFAULT 0 CHECK (fat_per_100g >= 0),
    fiber_per_100g DECIMAL(5,2) DEFAULT 0 CHECK (fiber_per_100g >= 0),
    sugar_per_100g DECIMAL(5,2) DEFAULT 0 CHECK (sugar_per_100g >= 0),
    sodium_per_100g DECIMAL(7,2) DEFAULT 0 CHECK (sodium_per_100g >= 0), -- mg
    
    -- Additional micronutrients (per 100g)
    vitamin_c_mg DECIMAL(6,2) DEFAULT 0,
    calcium_mg DECIMAL(6,2) DEFAULT 0,
    iron_mg DECIMAL(5,2) DEFAULT 0,
    
    -- Food properties
    is_organic BOOLEAN DEFAULT false,
    is_processed BOOLEAN DEFAULT false,
    glycemic_index INTEGER CHECK (glycemic_index BETWEEN 0 AND 100),
    
    -- Sustainability and cost
    carbon_footprint_kg DECIMAL(5,3), -- kg CO2 equivalent
    average_cost_per_100g DECIMAL(5,2), -- in user's currency
    seasonality VARCHAR(50), -- 'year-round', 'spring', 'summer', 'fall', 'winter'
    
    -- Search and categorization
    tags TEXT[],
    allergens TEXT[],
    
    -- Metadata
    data_source VARCHAR(100) DEFAULT 'manual',
    verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Search optimization
    search_vector tsvector GENERATED ALWAYS AS (to_tsvector('english', name || ' ' || COALESCE(brand, '') || ' ' || category)) STORED
);

-- Enhanced Recipes table
CREATE TABLE recipes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    instructions JSONB NOT NULL, -- Array of step objects
    
    -- Timing and difficulty
    prep_time_minutes INTEGER DEFAULT 0 CHECK (prep_time_minutes >= 0),
    cook_time_minutes INTEGER DEFAULT 0 CHECK (cook_time_minutes >= 0),
    total_time_minutes INTEGER GENERATED ALWAYS AS (prep_time_minutes + cook_time_minutes) STORED,
    difficulty recipe_difficulty DEFAULT 'medium',
    servings INTEGER DEFAULT 1 CHECK (servings > 0),
    
    -- Nutrition (calculated from ingredients)
    total_calories DECIMAL(7,2),
    total_protein DECIMAL(6,2),
    total_carbs DECIMAL(6,2),
    total_fat DECIMAL(6,2),
    total_fiber DECIMAL(5,2),
    
    -- Recipe metadata
    cuisine_type VARCHAR(100),
    meal_types meal_type[],
    dietary_compatibility dietary_restriction[],
    equipment_needed TEXT[],
    
    -- User engagement
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    is_public BOOLEAN DEFAULT false,
    rating DECIMAL(3,2) CHECK (rating BETWEEN 0 AND 5),
    rating_count INTEGER DEFAULT 0,
    
    -- AI/Generated content
    is_ai_generated BOOLEAN DEFAULT false,
    ai_model_version VARCHAR(50),
    generation_prompt TEXT,
    
    -- Media
    image_url TEXT,
    video_url TEXT,
    
    -- Metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Search optimization
    search_vector tsvector GENERATED ALWAYS AS (to_tsvector('english', name || ' ' || COALESCE(description, '') || ' ' || COALESCE(cuisine_type, ''))) STORED
);

-- Recipe ingredients junction table
CREATE TABLE recipe_ingredients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipe_id UUID NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
    food_id UUID NOT NULL REFERENCES foods(id) ON DELETE CASCADE,
    quantity_grams DECIMAL(7,2) NOT NULL CHECK (quantity_grams > 0),
    
    -- Alternative quantity formats
    quantity_display VARCHAR(100), -- "1 cup", "2 tablespoons", etc.
    is_optional BOOLEAN DEFAULT false,
    preparation_notes TEXT, -- "diced", "chopped", "cooked", etc.
    
    -- Order in recipe
    display_order INTEGER DEFAULT 0,
    
    UNIQUE(recipe_id, food_id)
);

-- Enhanced Meal Plans table
CREATE TABLE meal_plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    
    -- Plan period
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    duration_days INTEGER GENERATED ALWAYS AS (end_date - start_date + 1) STORED,
    
    -- Plan status and metadata
    status plan_status DEFAULT 'draft',
    is_active BOOLEAN DEFAULT false,
    
    -- Targets and goals
    target_calories_per_day INTEGER,
    target_protein_per_day DECIMAL(6,2),
    target_carbs_per_day DECIMAL(6,2),
    target_fat_per_day DECIMAL(6,2),
    
    -- Plan generation metadata
    generated_by VARCHAR(50) DEFAULT 'manual', -- 'manual', 'ai_gpt', 'smart_engine'
    generation_parameters JSONB,
    
    -- Progress tracking
    adherence_score DECIMAL(5,2), -- 0-100
    completion_percentage DECIMAL(5,2),
    
    -- Cost and sustainability
    estimated_cost_per_day DECIMAL(7,2),
    carbon_footprint_per_day DECIMAL(6,3),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT valid_date_range CHECK (end_date >= start_date),
    CONSTRAINT valid_duration CHECK (duration_days <= 365) -- Max 1 year plans
);

-- Meal plan items (scheduled meals)
CREATE TABLE meal_plan_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    meal_plan_id UUID NOT NULL REFERENCES meal_plans(id) ON DELETE CASCADE,
    recipe_id UUID REFERENCES recipes(id) ON DELETE SET NULL,
    
    -- Scheduling
    planned_date DATE NOT NULL,
    meal_type meal_type NOT NULL,
    planned_time TIME,
    
    -- Serving adjustments
    servings DECIMAL(4,2) DEFAULT 1 CHECK (servings > 0),
    
    -- Completion tracking
    is_completed BOOLEAN DEFAULT false,
    completed_at TIMESTAMP WITH TIME ZONE,
    completion_rating INTEGER CHECK (completion_rating BETWEEN 1 AND 5),
    completion_notes TEXT,
    
    -- Substitutions
    original_recipe_id UUID REFERENCES recipes(id),
    substitution_reason TEXT,
    
    -- Quick nutrition reference (denormalized for performance)
    planned_calories DECIMAL(7,2),
    planned_protein DECIMAL(6,2),
    planned_carbs DECIMAL(6,2),
    planned_fat DECIMAL(6,2),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(meal_plan_id, planned_date, meal_type)
);

-- User preferences and learning
CREATE TABLE user_preferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Preference details
    preference_type preference_type NOT NULL,
    item_type VARCHAR(50) NOT NULL, -- 'recipe', 'food', 'cuisine', 'ingredient'
    item_id UUID, -- Can reference foods or recipes
    item_name VARCHAR(255) NOT NULL,
    cuisine_type VARCHAR(100),
    
    -- ML/AI scoring
    confidence_score DECIMAL(5,4) DEFAULT 0.5 CHECK (confidence_score BETWEEN 0 AND 1),
    strength DECIMAL(3,2) DEFAULT 1.0 CHECK (strength BETWEEN 0 AND 10),
    
    -- Context
    learned_from VARCHAR(50), -- 'explicit', 'implicit', 'completion_rating', 'skip_frequency'
    context_data JSONB,
    
    -- Temporal aspects
    is_active BOOLEAN DEFAULT true,
    expires_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(user_id, item_type, item_name)
);

-- Shopping lists
CREATE TABLE shopping_lists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    meal_plan_id UUID REFERENCES meal_plans(id) ON DELETE SET NULL,
    
    name VARCHAR(255) NOT NULL,
    description TEXT,
    
    -- Shopping metadata
    estimated_total_cost DECIMAL(8,2),
    store_preference VARCHAR(100),
    
    -- Status
    is_completed BOOLEAN DEFAULT false,
    completed_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Shopping list items
CREATE TABLE shopping_list_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shopping_list_id UUID NOT NULL REFERENCES shopping_lists(id) ON DELETE CASCADE,
    food_id UUID REFERENCES foods(id) ON DELETE SET NULL,
    
    -- Item details
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    quantity_needed DECIMAL(7,2) NOT NULL,
    unit VARCHAR(50) DEFAULT 'grams',
    notes TEXT,
    
    -- Shopping status
    is_purchased BOOLEAN DEFAULT false,
    purchased_at TIMESTAMP WITH TIME ZONE,
    actual_cost DECIMAL(6,2),
    actual_quantity DECIMAL(7,2),
    
    -- Ordering
    display_order INTEGER DEFAULT 0,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User activity log for analytics and debugging
CREATE TABLE user_activity_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Activity details
    activity_type VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50), -- 'meal_plan', 'recipe', 'food', etc.
    entity_id UUID,
    
    -- Context
    action VARCHAR(100) NOT NULL, -- 'create', 'update', 'delete', 'view', 'complete', etc.
    details JSONB,
    
    -- Session context
    session_id UUID,
    user_agent TEXT,
    ip_address INET,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Nutrition goals tracking (historical)
CREATE TABLE nutrition_goals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Goal period
    start_date DATE NOT NULL,
    end_date DATE,
    
    -- Targets
    target_calories INTEGER,
    target_protein_g DECIMAL(6,2),
    target_carbs_g DECIMAL(6,2),
    target_fat_g DECIMAL(6,2),
    target_fiber_g DECIMAL(5,2),
    target_weight_kg DECIMAL(5,2),
    
    -- Progress
    is_active BOOLEAN DEFAULT true,
    achieved BOOLEAN DEFAULT false,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Daily nutrition summary (for analytics and progress tracking)
CREATE TABLE daily_nutrition_summary (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    
    -- Actual consumption
    total_calories DECIMAL(7,2) DEFAULT 0,
    total_protein DECIMAL(6,2) DEFAULT 0,
    total_carbs DECIMAL(6,2) DEFAULT 0,
    total_fat DECIMAL(6,2) DEFAULT 0,
    total_fiber DECIMAL(5,2) DEFAULT 0,
    
    -- Goal comparison
    calorie_goal INTEGER,
    protein_goal DECIMAL(6,2),
    carbs_goal DECIMAL(6,2),
    fat_goal DECIMAL(6,2),
    
    -- Metrics
    adherence_score DECIMAL(5,2), -- 0-100
    meals_completed INTEGER DEFAULT 0,
    meals_planned INTEGER DEFAULT 0,
    
    -- Computed metrics
    calorie_deficit DECIMAL(7,2),
    macro_balance_score DECIMAL(5,2),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(user_id, date)
);

-- ============================================
-- INDEXES FOR PERFORMANCE OPTIMIZATION
-- ============================================

-- Users table indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_active ON users(is_active) WHERE is_active = true;
CREATE INDEX idx_users_onboarding ON users(onboarding_completed) WHERE onboarding_completed = false;

-- Foods table indexes
CREATE INDEX idx_foods_category ON foods(category);
CREATE INDEX idx_foods_name_trgm ON foods USING gin(name gin_trgm_ops);
CREATE INDEX idx_foods_search ON foods USING gin(search_vector);
CREATE INDEX idx_foods_verified ON foods(verified) WHERE verified = true;
CREATE INDEX idx_foods_nutrition ON foods(calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g);

-- Recipes table indexes
CREATE INDEX idx_recipes_search ON recipes USING gin(search_vector);
CREATE INDEX idx_recipes_meal_types ON recipes USING gin(meal_types);
CREATE INDEX idx_recipes_dietary ON recipes USING gin(dietary_compatibility);
CREATE INDEX idx_recipes_public ON recipes(is_public) WHERE is_public = true;
CREATE INDEX idx_recipes_creator ON recipes(created_by);
CREATE INDEX idx_recipes_difficulty_time ON recipes(difficulty, total_time_minutes);
CREATE INDEX idx_recipes_rating ON recipes(rating DESC, rating_count DESC) WHERE rating IS NOT NULL;

-- Recipe ingredients indexes
CREATE INDEX idx_recipe_ingredients_recipe ON recipe_ingredients(recipe_id);
CREATE INDEX idx_recipe_ingredients_food ON recipe_ingredients(food_id);

-- Meal plans indexes
CREATE INDEX idx_meal_plans_user ON meal_plans(user_id);
CREATE INDEX idx_meal_plans_active ON meal_plans(user_id, is_active) WHERE is_active = true;
CREATE INDEX idx_meal_plans_status ON meal_plans(status);
CREATE INDEX idx_meal_plans_dates ON meal_plans(start_date, end_date);

-- Meal plan items indexes
CREATE INDEX idx_meal_plan_items_plan ON meal_plan_items(meal_plan_id);
CREATE INDEX idx_meal_plan_items_date ON meal_plan_items(planned_date);
CREATE INDEX idx_meal_plan_items_user_date ON meal_plan_items(meal_plan_id, planned_date, meal_type);
CREATE INDEX idx_meal_plan_items_completion ON meal_plan_items(is_completed, completed_at);

-- User preferences indexes
CREATE INDEX idx_user_preferences_user ON user_preferences(user_id);
CREATE INDEX idx_user_preferences_type ON user_preferences(preference_type, item_type);
CREATE INDEX idx_user_preferences_active ON user_preferences(user_id, is_active) WHERE is_active = true;

-- Shopping lists indexes
CREATE INDEX idx_shopping_lists_user ON shopping_lists(user_id);
CREATE INDEX idx_shopping_lists_plan ON shopping_lists(meal_plan_id);
CREATE INDEX idx_shopping_list_items_list ON shopping_list_items(shopping_list_id);

-- Activity log indexes (for analytics)
CREATE INDEX idx_activity_log_user ON user_activity_log(user_id);
CREATE INDEX idx_activity_log_type ON user_activity_log(activity_type, created_at);
CREATE INDEX idx_activity_log_date ON user_activity_log(created_at);

-- Daily summary indexes
CREATE INDEX idx_daily_summary_user_date ON daily_nutrition_summary(user_id, date);
CREATE INDEX idx_daily_summary_date ON daily_nutrition_summary(date);

-- ============================================
-- TRIGGERS AND FUNCTIONS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_foods_updated_at BEFORE UPDATE ON foods FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_recipes_updated_at BEFORE UPDATE ON recipes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_meal_plans_updated_at BEFORE UPDATE ON meal_plans FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_preferences_updated_at BEFORE UPDATE ON user_preferences FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_shopping_lists_updated_at BEFORE UPDATE ON shopping_lists FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_nutrition_goals_updated_at BEFORE UPDATE ON nutrition_goals FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_daily_summary_updated_at BEFORE UPDATE ON daily_nutrition_summary FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to calculate recipe nutrition from ingredients
CREATE OR REPLACE FUNCTION calculate_recipe_nutrition()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE recipes SET
        total_calories = (
            SELECT COALESCE(SUM(
                ri.quantity_grams * f.calories_per_100g / 100
            ), 0)
            FROM recipe_ingredients ri
            JOIN foods f ON ri.food_id = f.id
            WHERE ri.recipe_id = NEW.recipe_id
        ),
        total_protein = (
            SELECT COALESCE(SUM(
                ri.quantity_grams * f.protein_per_100g / 100
            ), 0)
            FROM recipe_ingredients ri
            JOIN foods f ON ri.food_id = f.id
            WHERE ri.recipe_id = NEW.recipe_id
        ),
        total_carbs = (
            SELECT COALESCE(SUM(
                ri.quantity_grams * f.carbs_per_100g / 100
            ), 0)
            FROM recipe_ingredients ri
            JOIN foods f ON ri.food_id = f.id
            WHERE ri.recipe_id = NEW.recipe_id
        ),
        total_fat = (
            SELECT COALESCE(SUM(
                ri.quantity_grams * f.fat_per_100g / 100
            ), 0)
            FROM recipe_ingredients ri
            JOIN foods f ON ri.food_id = f.id
            WHERE ri.recipe_id = NEW.recipe_id
        ),
        total_fiber = (
            SELECT COALESCE(SUM(
                ri.quantity_grams * f.fiber_per_100g / 100
            ), 0)
            FROM recipe_ingredients ri
            JOIN foods f ON ri.food_id = f.id
            WHERE ri.recipe_id = NEW.recipe_id
        ),
        updated_at = NOW()
    WHERE id = NEW.recipe_id;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to recalculate recipe nutrition when ingredients change
CREATE TRIGGER update_recipe_nutrition 
    AFTER INSERT OR UPDATE OR DELETE ON recipe_ingredients
    FOR EACH ROW EXECUTE FUNCTION calculate_recipe_nutrition();

-- Function to update daily nutrition summary
CREATE OR REPLACE FUNCTION update_daily_nutrition_summary(user_uuid UUID, summary_date DATE)
RETURNS VOID AS $$
BEGIN
    INSERT INTO daily_nutrition_summary (
        user_id, date, 
        total_calories, total_protein, total_carbs, total_fat, total_fiber,
        meals_completed, meals_planned
    )
    SELECT 
        user_uuid,
        summary_date,
        COALESCE(SUM(CASE WHEN mpi.is_completed THEN 
            r.total_calories * mpi.servings ELSE 0 END), 0),
        COALESCE(SUM(CASE WHEN mpi.is_completed THEN 
            r.total_protein * mpi.servings ELSE 0 END), 0),
        COALESCE(SUM(CASE WHEN mpi.is_completed THEN 
            r.total_carbs * mpi.servings ELSE 0 END), 0),
        COALESCE(SUM(CASE WHEN mpi.is_completed THEN 
            r.total_fat * mpi.servings ELSE 0 END), 0),
        COALESCE(SUM(CASE WHEN mpi.is_completed THEN 
            r.total_fiber * mpi.servings ELSE 0 END), 0),
        COUNT(*) FILTER (WHERE mpi.is_completed),
        COUNT(*)
    FROM meal_plan_items mpi
    JOIN meal_plans mp ON mpi.meal_plan_id = mp.id
    LEFT JOIN recipes r ON mpi.recipe_id = r.id
    WHERE mp.user_id = user_uuid 
        AND mpi.planned_date = summary_date
        AND mp.is_active = true
    ON CONFLICT (user_id, date) 
    DO UPDATE SET
        total_calories = EXCLUDED.total_calories,
        total_protein = EXCLUDED.total_protein,
        total_carbs = EXCLUDED.total_carbs,
        total_fat = EXCLUDED.total_fat,
        total_fiber = EXCLUDED.total_fiber,
        meals_completed = EXCLUDED.meals_completed,
        meals_planned = EXCLUDED.meals_planned,
        updated_at = NOW();
END;
$$ language 'plpgsql';

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on all user-related tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE meal_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE meal_plan_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE shopping_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE shopping_list_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE nutrition_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_nutrition_summary ENABLE ROW LEVEL SECURITY;

-- User policies - users can only access their own data
CREATE POLICY "Users can view own profile" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth.uid() = id);

-- Meal plan policies
CREATE POLICY "Users can manage own meal plans" ON meal_plans FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own meal plan items" ON meal_plan_items FOR ALL USING (
    auth.uid() = (SELECT user_id FROM meal_plans WHERE id = meal_plan_id)
);

-- User preferences policies
CREATE POLICY "Users can manage own preferences" ON user_preferences FOR ALL USING (auth.uid() = user_id);

-- Shopping list policies
CREATE POLICY "Users can manage own shopping lists" ON shopping_lists FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own shopping list items" ON shopping_list_items FOR ALL USING (
    auth.uid() = (SELECT user_id FROM shopping_lists WHERE id = shopping_list_id)
);

-- Activity log policies
CREATE POLICY "Users can view own activity" ON user_activity_log FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "System can insert activity" ON user_activity_log FOR INSERT WITH CHECK (true);

-- Nutrition goals and summary policies
CREATE POLICY "Users can manage own nutrition goals" ON nutrition_goals FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can view own daily summary" ON daily_nutrition_summary FOR ALL USING (auth.uid() = user_id);

-- Public access for foods and recipes (with some restrictions)
CREATE POLICY "Anyone can view verified foods" ON foods FOR SELECT USING (verified = true);
CREATE POLICY "Anyone can view public recipes" ON recipes FOR SELECT USING (is_public = true);
CREATE POLICY "Users can view own recipes" ON recipes FOR SELECT USING (auth.uid() = created_by);
CREATE POLICY "Users can manage own recipes" ON recipes FOR ALL USING (auth.uid() = created_by);

-- Recipe ingredients policies
CREATE POLICY "Anyone can view recipe ingredients for public recipes" ON recipe_ingredients FOR SELECT USING (
    EXISTS (SELECT 1 FROM recipes WHERE id = recipe_id AND (is_public = true OR created_by = auth.uid()))
);
CREATE POLICY "Users can manage own recipe ingredients" ON recipe_ingredients FOR ALL USING (
    EXISTS (SELECT 1 FROM recipes WHERE id = recipe_id AND created_by = auth.uid())
);

-- ============================================
-- SAMPLE DATA AND SEED FUNCTIONS
-- ============================================

-- Function to seed basic food data
CREATE OR REPLACE FUNCTION seed_basic_foods()
RETURNS VOID AS $$
BEGIN
    INSERT INTO foods (name, category, calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, fiber_per_100g, verified) VALUES
    -- Proteins
    ('Chicken Breast (skinless)', 'Protein', 165, 31, 0, 3.6, 0, true),
    ('Salmon Fillet', 'Protein', 208, 25.4, 0, 12.4, 0, true),
    ('Eggs (whole)', 'Protein', 155, 13, 1.1, 11, 0, true),
    ('Greek Yogurt (plain)', 'Dairy', 97, 10, 3.6, 5, 0, true),
    ('Tofu (firm)', 'Protein', 144, 15.7, 4.3, 8.7, 2.3, true),
    
    -- Carbohydrates
    ('Brown Rice (cooked)', 'Grains', 123, 2.6, 23, 0.9, 1.8, true),
    ('Quinoa (cooked)', 'Grains', 120, 4.4, 21.3, 1.9, 2.8, true),
    ('Sweet Potato', 'Vegetables', 86, 1.6, 20.1, 0.1, 3, true),
    ('Oats (rolled)', 'Grains', 389, 16.9, 66.3, 6.9, 10.6, true),
    ('Banana', 'Fruits', 89, 1.1, 22.8, 0.3, 2.6, true),
    
    -- Vegetables
    ('Broccoli', 'Vegetables', 34, 2.8, 6.6, 0.4, 2.6, true),
    ('Spinach', 'Vegetables', 23, 2.9, 3.6, 0.4, 2.2, true),
    ('Bell Pepper (red)', 'Vegetables', 31, 1, 7.3, 0.3, 2.5, true),
    ('Avocado', 'Fruits', 160, 2, 8.5, 14.7, 6.7, true),
    ('Carrots', 'Vegetables', 41, 0.9, 9.6, 0.2, 2.8, true),
    
    -- Fats
    ('Olive Oil', 'Fats', 884, 0, 0, 100, 0, true),
    ('Almonds', 'Nuts', 579, 21.2, 21.6, 49.9, 12.5, true),
    ('Peanut Butter', 'Nuts', 588, 25.1, 19.6, 50.4, 8, true);
    
    -- Update search vectors
    UPDATE foods SET search_vector = to_tsvector('english', name || ' ' || category) WHERE search_vector IS NULL;
END;
$$ language 'plpgsql';

-- Call the seed function
SELECT seed_basic_foods();

-- ============================================
-- PERFORMANCE VIEWS
-- ============================================

-- View for user dashboard summary
CREATE OR REPLACE VIEW user_dashboard_summary AS
SELECT 
    u.id as user_id,
    u.full_name,
    u.target_calories,
    u.target_protein_g,
    u.target_carbs_g,
    u.target_fat_g,
    
    -- Today's progress
    COALESCE(dns_today.total_calories, 0) as today_calories,
    COALESCE(dns_today.total_protein, 0) as today_protein,
    COALESCE(dns_today.total_carbs, 0) as today_carbs,
    COALESCE(dns_today.total_fat, 0) as today_fat,
    COALESCE(dns_today.meals_completed, 0) as today_meals_completed,
    COALESCE(dns_today.meals_planned, 0) as today_meals_planned,
    
    -- Weekly averages
    COALESCE(dns_week.avg_calories, 0) as week_avg_calories,
    COALESCE(dns_week.avg_adherence, 0) as week_avg_adherence,
    
    -- Active meal plan
    mp.id as active_meal_plan_id,
    mp.name as active_meal_plan_name,
    mp.start_date as plan_start_date,
    mp.end_date as plan_end_date
    
FROM users u
LEFT JOIN daily_nutrition_summary dns_today ON u.id = dns_today.user_id AND dns_today.date = CURRENT_DATE
LEFT JOIN (
    SELECT 
        user_id,
        AVG(total_calories) as avg_calories,
        AVG(adherence_score) as avg_adherence
    FROM daily_nutrition_summary 
    WHERE date >= CURRENT_DATE - INTERVAL '7 days'
    GROUP BY user_id
) dns_week ON u.id = dns_week.user_id
LEFT JOIN meal_plans mp ON u.id = mp.user_id AND mp.is_active = true;

-- View for recipe search with nutrition and ratings
CREATE OR REPLACE VIEW recipe_search_view AS
SELECT 
    r.id,
    r.name,
    r.description,
    r.total_time_minutes,
    r.difficulty,
    r.servings,
    r.total_calories,
    r.total_protein,
    r.total_carbs,
    r.total_fat,
    r.cuisine_type,
    r.meal_types,
    r.dietary_compatibility,
    r.rating,
    r.rating_count,
    r.is_public,
    r.created_by,
    u.full_name as creator_name,
    
    -- Calculated fields
    ROUND(r.total_calories / r.servings, 0) as calories_per_serving,
    ROUND(r.total_protein / r.servings, 1) as protein_per_serving,
    
    -- Ingredient count
    (SELECT COUNT(*) FROM recipe_ingredients WHERE recipe_id = r.id) as ingredient_count,
    
    -- Main ingredients (first 5)
    (
        SELECT STRING_AGG(f.name, ', ' ORDER BY ri.display_order LIMIT 5)
        FROM recipe_ingredients ri
        JOIN foods f ON ri.food_id = f.id
        WHERE ri.recipe_id = r.id
    ) as main_ingredients
    
FROM recipes r
LEFT JOIN users u ON r.created_by = u.id
WHERE r.is_public = true OR r.created_by = auth.uid();

-- Grant permissions for the service role to access all tables
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO service_role;

-- Grant read access for authenticated users on public data
GRANT SELECT ON foods, recipes, recipe_ingredients TO authenticated;

-- Create useful indexes for common queries
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_meal_plan_items_today ON meal_plan_items(planned_date) WHERE planned_date = CURRENT_DATE;
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_recipes_quick_search ON recipes(total_time_minutes, difficulty, rating) WHERE is_public = true;
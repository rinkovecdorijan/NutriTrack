-- Migration script to upgrade existing NutriTrack database to enhanced schema
-- This script safely migrates existing data while adding new features

-- Start transaction
BEGIN;

-- Create backup tables for safety
CREATE TABLE users_backup AS SELECT * FROM users;
CREATE TABLE foods_backup AS SELECT * FROM foods;

-- ============================================
-- STEP 1: ADD NEW EXTENSIONS AND TYPES
-- ============================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Create new enum types (these will be added incrementally)
DO $$ BEGIN
    CREATE TYPE activity_level AS ENUM ('sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extremely_active');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE health_goal AS ENUM ('lose_weight', 'gain_weight', 'build_muscle', 'maintain_weight', 'improve_health');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE meal_type_new AS ENUM ('breakfast', 'lunch', 'dinner', 'snack', 'pre_workout', 'post_workout');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE dietary_restriction AS ENUM ('none', 'vegetarian', 'vegan', 'keto', 'paleo', 'gluten_free', 'dairy_free', 'low_carb', 'mediterranean');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE preference_type AS ENUM ('like', 'dislike', 'neutral', 'allergy');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE recipe_difficulty AS ENUM ('easy', 'medium', 'hard');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE plan_status AS ENUM ('draft', 'active', 'completed', 'paused');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- ============================================
-- STEP 2: ENHANCE EXISTING TABLES
-- ============================================

-- Enhance users table
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS full_name VARCHAR(255),
ADD COLUMN IF NOT EXISTS last_login TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS age INTEGER CHECK (age > 0 AND age < 150),
ADD COLUMN IF NOT EXISTS gender VARCHAR(20) CHECK (gender IN ('male', 'female', 'other')),
ADD COLUMN IF NOT EXISTS height_cm DECIMAL(5,2) CHECK (height_cm > 0),
ADD COLUMN IF NOT EXISTS current_weight_kg DECIMAL(5,2) CHECK (current_weight_kg > 0),
ADD COLUMN IF NOT EXISTS target_weight_kg DECIMAL(5,2) CHECK (target_weight_kg > 0),
ADD COLUMN IF NOT EXISTS activity_level_new activity_level DEFAULT 'moderately_active',
ADD COLUMN IF NOT EXISTS health_goal_new health_goal DEFAULT 'maintain_weight',
ADD COLUMN IF NOT EXISTS dietary_restrictions dietary_restriction[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS bmr DECIMAL(8,2),
ADD COLUMN IF NOT EXISTS tdee DECIMAL(8,2),
ADD COLUMN IF NOT EXISTS target_calories INTEGER CHECK (target_calories > 0),
ADD COLUMN IF NOT EXISTS target_protein_g DECIMAL(6,2),
ADD COLUMN IF NOT EXISTS target_carbs_g DECIMAL(6,2),
ADD COLUMN IF NOT EXISTS target_fat_g DECIMAL(6,2),
ADD COLUMN IF NOT EXISTS target_fiber_g DECIMAL(5,2),
ADD COLUMN IF NOT EXISTS preferred_meal_types meal_type_new[] DEFAULT '{breakfast,lunch,dinner}',
ADD COLUMN IF NOT EXISTS meals_per_day INTEGER DEFAULT 3 CHECK (meals_per_day BETWEEN 1 AND 6),
ADD COLUMN IF NOT EXISTS ai_preferences JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN DEFAULT false;

-- Extract data from existing profile JSONB to new columns
UPDATE users SET
    full_name = profile->>'name',
    age = CASE WHEN profile->>'age' ~ '^\d+$' THEN (profile->>'age')::INTEGER ELSE NULL END,
    current_weight_kg = CASE WHEN profile->>'weight' ~ '^\d+(\.\d+)?$' THEN (profile->>'weight')::DECIMAL ELSE NULL END,
    height_cm = CASE WHEN profile->>'height' ~ '^\d+(\.\d+)?$' THEN (profile->>'height')::DECIMAL ELSE NULL END,
    target_calories = CASE WHEN profile->>'calorie_goal' ~ '^\d+$' THEN (profile->>'calorie_goal')::INTEGER ELSE NULL END,
    activity_level_new = CASE 
        WHEN profile->>'activity_level' = 'sedentary' THEN 'sedentary'::activity_level
        WHEN profile->>'activity_level' = 'lightly_active' THEN 'lightly_active'::activity_level
        WHEN profile->>'activity_level' = 'moderately_active' THEN 'moderately_active'::activity_level
        WHEN profile->>'activity_level' = 'very_active' THEN 'very_active'::activity_level
        WHEN profile->>'activity_level' = 'extremely_active' THEN 'extremely_active'::activity_level
        ELSE 'moderately_active'::activity_level
    END,
    onboarding_completed = CASE WHEN profile->>'name' IS NOT NULL THEN true ELSE false END
WHERE profile IS NOT NULL;

-- Enhance foods table
ALTER TABLE foods
ADD COLUMN IF NOT EXISTS brand VARCHAR(255),
ADD COLUMN IF NOT EXISTS subcategory VARCHAR(100),
ADD COLUMN IF NOT EXISTS fiber_per_100g DECIMAL(5,2) DEFAULT 0 CHECK (fiber_per_100g >= 0),
ADD COLUMN IF NOT EXISTS sugar_per_100g DECIMAL(5,2) DEFAULT 0 CHECK (sugar_per_100g >= 0),
ADD COLUMN IF NOT EXISTS sodium_per_100g DECIMAL(7,2) DEFAULT 0 CHECK (sodium_per_100g >= 0),
ADD COLUMN IF NOT EXISTS vitamin_c_mg DECIMAL(6,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS calcium_mg DECIMAL(6,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS iron_mg DECIMAL(5,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS is_organic BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS is_processed BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS glycemic_index INTEGER CHECK (glycemic_index BETWEEN 0 AND 100),
ADD COLUMN IF NOT EXISTS carbon_footprint_kg DECIMAL(5,3),
ADD COLUMN IF NOT EXISTS average_cost_per_100g DECIMAL(5,2),
ADD COLUMN IF NOT EXISTS seasonality VARCHAR(50),
ADD COLUMN IF NOT EXISTS tags TEXT[],
ADD COLUMN IF NOT EXISTS allergens TEXT[],
ADD COLUMN IF NOT EXISTS data_source VARCHAR(100) DEFAULT 'manual',
ADD COLUMN IF NOT EXISTS verified BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS search_vector tsvector;

-- Update search vectors for existing foods
UPDATE foods SET search_vector = to_tsvector('english', name || ' ' || COALESCE(brand, '') || ' ' || category)
WHERE search_vector IS NULL;

-- Mark existing foods as verified
UPDATE foods SET verified = true WHERE verified IS NULL;

-- ============================================
-- STEP 3: CREATE NEW TABLES
-- ============================================

-- Create recipes table
CREATE TABLE IF NOT EXISTS recipes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    instructions JSONB NOT NULL DEFAULT '[]',
    
    prep_time_minutes INTEGER DEFAULT 0 CHECK (prep_time_minutes >= 0),
    cook_time_minutes INTEGER DEFAULT 0 CHECK (cook_time_minutes >= 0),
    total_time_minutes INTEGER GENERATED ALWAYS AS (prep_time_minutes + cook_time_minutes) STORED,
    difficulty recipe_difficulty DEFAULT 'medium',
    servings INTEGER DEFAULT 1 CHECK (servings > 0),
    
    total_calories DECIMAL(7,2),
    total_protein DECIMAL(6,2),
    total_carbs DECIMAL(6,2),
    total_fat DECIMAL(6,2),
    total_fiber DECIMAL(5,2),
    
    cuisine_type VARCHAR(100),
    meal_types meal_type_new[],
    dietary_compatibility dietary_restriction[],
    equipment_needed TEXT[],
    
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    is_public BOOLEAN DEFAULT false,
    rating DECIMAL(3,2) CHECK (rating BETWEEN 0 AND 5),
    rating_count INTEGER DEFAULT 0,
    
    is_ai_generated BOOLEAN DEFAULT false,
    ai_model_version VARCHAR(50),
    generation_prompt TEXT,
    
    image_url TEXT,
    video_url TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    search_vector tsvector GENERATED ALWAYS AS (to_tsvector('english', name || ' ' || COALESCE(description, '') || ' ' || COALESCE(cuisine_type, ''))) STORED
);

-- Create recipe_ingredients table
CREATE TABLE IF NOT EXISTS recipe_ingredients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipe_id UUID NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
    food_id UUID NOT NULL REFERENCES foods(id) ON DELETE CASCADE,
    quantity_grams DECIMAL(7,2) NOT NULL CHECK (quantity_grams > 0),
    
    quantity_display VARCHAR(100),
    is_optional BOOLEAN DEFAULT false,
    preparation_notes TEXT,
    display_order INTEGER DEFAULT 0,
    
    UNIQUE(recipe_id, food_id)
);

-- Enhance meal_plans table
ALTER TABLE meal_plans
ADD COLUMN IF NOT EXISTS duration_days INTEGER,
ADD COLUMN IF NOT EXISTS status plan_status DEFAULT 'draft',
ADD COLUMN IF NOT EXISTS target_calories_per_day INTEGER,
ADD COLUMN IF NOT EXISTS target_protein_per_day DECIMAL(6,2),
ADD COLUMN IF NOT EXISTS target_carbs_per_day DECIMAL(6,2),
ADD COLUMN IF NOT EXISTS target_fat_per_day DECIMAL(6,2),
ADD COLUMN IF NOT EXISTS generated_by VARCHAR(50) DEFAULT 'manual',
ADD COLUMN IF NOT EXISTS generation_parameters JSONB,
ADD COLUMN IF NOT EXISTS adherence_score DECIMAL(5,2),
ADD COLUMN IF NOT EXISTS completion_percentage DECIMAL(5,2),
ADD COLUMN IF NOT EXISTS estimated_cost_per_day DECIMAL(7,2),
ADD COLUMN IF NOT EXISTS carbon_footprint_per_day DECIMAL(6,3);

-- Update existing meal plans
UPDATE meal_plans SET 
    duration_days = end_date::date - start_date::date + 1,
    status = CASE WHEN is_active THEN 'active'::plan_status ELSE 'draft'::plan_status END
WHERE duration_days IS NULL;

-- Enhance meal_plan_items table
ALTER TABLE meal_plan_items
ADD COLUMN IF NOT EXISTS recipe_id UUID REFERENCES recipes(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS planned_time TIME,
ADD COLUMN IF NOT EXISTS servings DECIMAL(4,2) DEFAULT 1 CHECK (servings > 0),
ADD COLUMN IF NOT EXISTS completion_rating INTEGER CHECK (completion_rating BETWEEN 1 AND 5),
ADD COLUMN IF NOT EXISTS completion_notes TEXT,
ADD COLUMN IF NOT EXISTS original_recipe_id UUID REFERENCES recipes(id),
ADD COLUMN IF NOT EXISTS substitution_reason TEXT,
ADD COLUMN IF NOT EXISTS planned_calories DECIMAL(7,2),
ADD COLUMN IF NOT EXISTS planned_protein DECIMAL(6,2),
ADD COLUMN IF NOT EXISTS planned_carbs DECIMAL(6,2),
ADD COLUMN IF NOT EXISTS planned_fat DECIMAL(6,2);

-- Update meal_type column to use new enum (if needed)
-- Note: This would require careful handling in production

-- Create user_activity_log table
CREATE TABLE IF NOT EXISTS user_activity_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    activity_type VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id UUID,
    
    action VARCHAR(100) NOT NULL,
    details JSONB,
    
    session_id UUID,
    user_agent TEXT,
    ip_address INET,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create nutrition_goals table
CREATE TABLE IF NOT EXISTS nutrition_goals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    start_date DATE NOT NULL,
    end_date DATE,
    
    target_calories INTEGER,
    target_protein_g DECIMAL(6,2),
    target_carbs_g DECIMAL(6,2),
    target_fat_g DECIMAL(6,2),
    target_fiber_g DECIMAL(5,2),
    target_weight_kg DECIMAL(5,2),
    
    is_active BOOLEAN DEFAULT true,
    achieved BOOLEAN DEFAULT false,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create daily_nutrition_summary table
CREATE TABLE IF NOT EXISTS daily_nutrition_summary (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    
    total_calories DECIMAL(7,2) DEFAULT 0,
    total_protein DECIMAL(6,2) DEFAULT 0,
    total_carbs DECIMAL(6,2) DEFAULT 0,
    total_fat DECIMAL(6,2) DEFAULT 0,
    total_fiber DECIMAL(5,2) DEFAULT 0,
    
    calorie_goal INTEGER,
    protein_goal DECIMAL(6,2),
    carbs_goal DECIMAL(6,2),
    fat_goal DECIMAL(6,2),
    
    adherence_score DECIMAL(5,2),
    meals_completed INTEGER DEFAULT 0,
    meals_planned INTEGER DEFAULT 0,
    
    calorie_deficit DECIMAL(7,2),
    macro_balance_score DECIMAL(5,2),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(user_id, date)
);

-- Enhance shopping_lists table
ALTER TABLE shopping_lists
ADD COLUMN IF NOT EXISTS description TEXT,
ADD COLUMN IF NOT EXISTS estimated_total_cost DECIMAL(8,2),
ADD COLUMN IF NOT EXISTS store_preference VARCHAR(100),
ADD COLUMN IF NOT EXISTS completed_at TIMESTAMP WITH TIME ZONE;

-- Create shopping_list_items table (normalized from JSONB)
CREATE TABLE IF NOT EXISTS shopping_list_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shopping_list_id UUID NOT NULL REFERENCES shopping_lists(id) ON DELETE CASCADE,
    food_id UUID REFERENCES foods(id) ON DELETE SET NULL,
    
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    quantity_needed DECIMAL(7,2) NOT NULL,
    unit VARCHAR(50) DEFAULT 'grams',
    notes TEXT,
    
    is_purchased BOOLEAN DEFAULT false,
    purchased_at TIMESTAMP WITH TIME ZONE,
    actual_cost DECIMAL(6,2),
    actual_quantity DECIMAL(7,2),
    
    display_order INTEGER DEFAULT 0,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Migrate existing shopping list items from JSONB to normalized table
INSERT INTO shopping_list_items (shopping_list_id, name, category, quantity_needed, is_purchased)
SELECT 
    sl.id,
    item->>'name',
    item->>'category',
    CASE WHEN item->>'quantity' ~ '^\d+(\.\d+)?$' THEN (item->>'quantity')::DECIMAL ELSE 1 END,
    COALESCE((item->>'is_purchased')::BOOLEAN, false)
FROM shopping_lists sl,
     jsonb_array_elements(sl.items) AS item
WHERE sl.items IS NOT NULL AND jsonb_array_length(sl.items) > 0
ON CONFLICT DO NOTHING;

-- ============================================
-- STEP 4: CREATE PERFORMANCE INDEXES
-- ============================================

-- Users table indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_active ON users(is_active) WHERE is_active = true;
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_onboarding ON users(onboarding_completed) WHERE onboarding_completed = false;

-- Foods table indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_foods_category ON foods(category);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_foods_name_trgm ON foods USING gin(name gin_trgm_ops);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_foods_search ON foods USING gin(search_vector);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_foods_verified ON foods(verified) WHERE verified = true;
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_foods_nutrition ON foods(calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g);

-- Recipes table indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_recipes_search ON recipes USING gin(search_vector);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_recipes_meal_types ON recipes USING gin(meal_types);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_recipes_dietary ON recipes USING gin(dietary_compatibility);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_recipes_public ON recipes(is_public) WHERE is_public = true;
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_recipes_creator ON recipes(created_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_recipes_difficulty_time ON recipes(difficulty, total_time_minutes);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_recipes_rating ON recipes(rating DESC, rating_count DESC) WHERE rating IS NOT NULL;

-- Recipe ingredients indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_recipe_ingredients_recipe ON recipe_ingredients(recipe_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_recipe_ingredients_food ON recipe_ingredients(food_id);

-- Meal plans indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_meal_plans_user ON meal_plans(user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_meal_plans_active ON meal_plans(user_id, is_active) WHERE is_active = true;
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_meal_plans_status ON meal_plans(status);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_meal_plans_dates ON meal_plans(start_date, end_date);

-- Meal plan items indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_meal_plan_items_plan ON meal_plan_items(meal_plan_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_meal_plan_items_date ON meal_plan_items(planned_date);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_meal_plan_items_user_date ON meal_plan_items(meal_plan_id, planned_date, meal_type);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_meal_plan_items_completion ON meal_plan_items(is_completed, completed_at);

-- User preferences indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_preferences_user ON user_preferences(user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_preferences_type ON user_preferences(preference_type, item_type);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_preferences_active ON user_preferences(user_id, is_active) WHERE is_active = true;

-- Shopping lists indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_shopping_lists_user ON shopping_lists(user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_shopping_lists_plan ON shopping_lists(meal_plan_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_shopping_list_items_list ON shopping_list_items(shopping_list_id);

-- Activity log indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_activity_log_user ON user_activity_log(user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_activity_log_type ON user_activity_log(activity_type, created_at);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_activity_log_date ON user_activity_log(created_at);

-- Daily summary indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_daily_summary_user_date ON daily_nutrition_summary(user_id, date);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_daily_summary_date ON daily_nutrition_summary(date);

-- ============================================
-- STEP 5: CREATE TRIGGERS AND FUNCTIONS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers to new columns
DO $$ BEGIN
    CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TRIGGER update_foods_updated_at BEFORE UPDATE ON foods FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TRIGGER update_recipes_updated_at BEFORE UPDATE ON recipes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TRIGGER update_meal_plans_updated_at BEFORE UPDATE ON meal_plans FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TRIGGER update_user_preferences_updated_at BEFORE UPDATE ON user_preferences FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TRIGGER update_shopping_lists_updated_at BEFORE UPDATE ON shopping_lists FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TRIGGER update_nutrition_goals_updated_at BEFORE UPDATE ON nutrition_goals FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TRIGGER update_daily_summary_updated_at BEFORE UPDATE ON daily_nutrition_summary FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- ============================================
-- STEP 6: CREATE PERFORMANCE VIEWS
-- ============================================

-- Create user dashboard summary view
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
    
    -- Active meal plan
    mp.id as active_meal_plan_id,
    mp.name as active_meal_plan_name
    
FROM users u
LEFT JOIN daily_nutrition_summary dns_today ON u.id = dns_today.user_id AND dns_today.date = CURRENT_DATE
LEFT JOIN meal_plans mp ON u.id = mp.user_id AND mp.is_active = true;

-- Create recipe search view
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
    
    -- Calculated fields
    CASE WHEN r.servings > 0 THEN ROUND(r.total_calories / r.servings, 0) ELSE 0 END as calories_per_serving,
    CASE WHEN r.servings > 0 THEN ROUND(r.total_protein / r.servings, 1) ELSE 0 END as protein_per_serving,
    
    -- Ingredient count
    (SELECT COUNT(*) FROM recipe_ingredients WHERE recipe_id = r.id) as ingredient_count
    
FROM recipes r
WHERE r.is_public = true OR r.created_by = auth.uid();

-- ============================================
-- STEP 7: UPDATE ROW LEVEL SECURITY
-- ============================================

-- Enable RLS on new tables
ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE shopping_list_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE nutrition_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_nutrition_summary ENABLE ROW LEVEL SECURITY;

-- Create policies for new tables
CREATE POLICY "Users can view public recipes" ON recipes FOR SELECT USING (is_public = true);
CREATE POLICY "Users can view own recipes" ON recipes FOR SELECT USING (auth.uid() = created_by);
CREATE POLICY "Users can manage own recipes" ON recipes FOR ALL USING (auth.uid() = created_by);

CREATE POLICY "Anyone can view recipe ingredients for accessible recipes" ON recipe_ingredients FOR SELECT USING (
    EXISTS (SELECT 1 FROM recipes WHERE id = recipe_id AND (is_public = true OR created_by = auth.uid()))
);
CREATE POLICY "Users can manage own recipe ingredients" ON recipe_ingredients FOR ALL USING (
    EXISTS (SELECT 1 FROM recipes WHERE id = recipe_id AND created_by = auth.uid())
);

CREATE POLICY "Users can manage own shopping list items" ON shopping_list_items FOR ALL USING (
    auth.uid() = (SELECT user_id FROM shopping_lists WHERE id = shopping_list_id)
);

CREATE POLICY "Users can view own activity" ON user_activity_log FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "System can insert activity" ON user_activity_log FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can manage own nutrition goals" ON nutrition_goals FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can view own daily summary" ON daily_nutrition_summary FOR ALL USING (auth.uid() = user_id);

-- ============================================
-- STEP 8: SEED ENHANCED FOOD DATA
-- ============================================

-- Insert additional nutritious foods with enhanced data
INSERT INTO foods (name, category, subcategory, calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, fiber_per_100g, verified, tags, is_processed) VALUES
-- Additional proteins
('Turkey Breast', 'Protein', 'Poultry', 189, 29, 0, 7.4, 0, true, ARRAY['lean', 'high-protein'], false),
('Black Beans', 'Legumes', 'Beans', 132, 8.9, 23, 0.5, 8.7, true, ARRAY['plant-based', 'high-fiber'], false),
('Cottage Cheese', 'Dairy', 'Cheese', 98, 11.1, 3.4, 4.3, 0, true, ARRAY['high-protein', 'low-fat'], false),

-- Healthy fats
('Chia Seeds', 'Seeds', 'Seeds', 486, 16.5, 42.1, 30.7, 34.4, true, ARRAY['omega-3', 'superfood', 'high-fiber'], false),
('Walnuts', 'Nuts', 'Tree Nuts', 654, 15.2, 13.7, 65.2, 6.7, true, ARRAY['omega-3', 'brain-food'], false),

-- Complex carbs
('Lentils (red)', 'Legumes', 'Lentils', 116, 9, 20, 0.4, 7.9, true, ARRAY['plant-based', 'high-protein', 'high-fiber'], false),
('Buckwheat', 'Grains', 'Pseudo-cereal', 343, 13.3, 71.5, 3.4, 10, true, ARRAY['gluten-free', 'complete-protein'], false)

ON CONFLICT (name, category) DO NOTHING;

-- Update search vectors for new foods
UPDATE foods SET search_vector = to_tsvector('english', name || ' ' || COALESCE(subcategory, '') || ' ' || category || ' ' || COALESCE(array_to_string(tags, ' '), ''))
WHERE search_vector IS NULL OR search_vector = to_tsvector('english', name || ' ' || category);

-- ============================================
-- STEP 9: CLEANUP AND FINALIZATION
-- ============================================

-- Grant permissions
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO service_role;

-- Grant specific permissions for authenticated users
GRANT SELECT ON foods, recipes, recipe_ingredients TO authenticated;
GRANT SELECT ON user_dashboard_summary, recipe_search_view TO authenticated;

-- Create notification for successful migration
DO $$
BEGIN
    RAISE NOTICE 'Database migration completed successfully!';
    RAISE NOTICE 'Enhanced schema with % tables created', (SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public');
    RAISE NOTICE 'Users migrated: %', (SELECT count(*) FROM users);
    RAISE NOTICE 'Foods available: %', (SELECT count(*) FROM foods);
END $$;

-- Commit the transaction
COMMIT;

-- Vacuum and analyze for better performance
VACUUM ANALYZE;
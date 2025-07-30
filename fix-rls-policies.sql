-- Fix RLS policies for meal planning app
-- Run this in your Supabase SQL Editor to fix the meal plan creation issue

-- Enable RLS on all tables (in case it's not enabled)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meal_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meal_plan_items ENABLE ROW LEVEL SECURITY;

-- Drop all existing policies to start fresh
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.users;
DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
DROP POLICY IF EXISTS "Users can delete own profile" ON public.users;

DROP POLICY IF EXISTS "Users can view own meals" ON public.meals;
DROP POLICY IF EXISTS "Users can insert own meals" ON public.meals;
DROP POLICY IF EXISTS "Users can update own meals" ON public.meals;
DROP POLICY IF EXISTS "Users can delete own meals" ON public.meals;

DROP POLICY IF EXISTS "Users can view own meal plans" ON public.meal_plans;
DROP POLICY IF EXISTS "Users can insert own meal plans" ON public.meal_plans;
DROP POLICY IF EXISTS "Users can update own meal plans" ON public.meal_plans;
DROP POLICY IF EXISTS "Users can delete own meal plans" ON public.meal_plans;

DROP POLICY IF EXISTS "Users can view own meal plan items" ON public.meal_plan_items;
DROP POLICY IF EXISTS "Users can insert own meal plan items" ON public.meal_plan_items;
DROP POLICY IF EXISTS "Users can update own meal plan items" ON public.meal_plan_items;
DROP POLICY IF EXISTS "Users can delete own meal plan items" ON public.meal_plan_items;

-- Create new RLS policies

-- Users table policies
CREATE POLICY "Users can view own profile" ON public.users 
    FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.users 
    FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.users 
    FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can delete own profile" ON public.users 
    FOR DELETE USING (auth.uid() = id);

-- Meals table policies
CREATE POLICY "Users can view own meals" ON public.meals 
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own meals" ON public.meals 
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own meals" ON public.meals 
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own meals" ON public.meals 
    FOR DELETE USING (auth.uid() = user_id);

-- Meal plans table policies (THIS IS THE KEY FIX)
CREATE POLICY "Users can view own meal plans" ON public.meal_plans 
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own meal plans" ON public.meal_plans 
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own meal plans" ON public.meal_plans 
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own meal plans" ON public.meal_plans 
    FOR DELETE USING (auth.uid() = user_id);

-- Meal plan items table policies
CREATE POLICY "Users can view own meal plan items" ON public.meal_plan_items 
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM public.meal_plans WHERE meal_plans.id = meal_plan_items.meal_plan_id AND meal_plans.user_id = auth.uid())
    );
CREATE POLICY "Users can insert own meal plan items" ON public.meal_plan_items 
    FOR INSERT WITH CHECK (
        EXISTS (SELECT 1 FROM public.meal_plans WHERE meal_plans.id = meal_plan_items.meal_plan_id AND meal_plans.user_id = auth.uid())
    );
CREATE POLICY "Users can update own meal plan items" ON public.meal_plan_items 
    FOR UPDATE USING (
        EXISTS (SELECT 1 FROM public.meal_plans WHERE meal_plans.id = meal_plan_items.meal_plan_id AND meal_plans.user_id = auth.uid())
    );
CREATE POLICY "Users can delete own meal plan items" ON public.meal_plan_items 
    FOR DELETE USING (
        EXISTS (SELECT 1 FROM public.meal_plans WHERE meal_plans.id = meal_plan_items.meal_plan_id AND meal_plans.user_id = auth.uid())
    );

-- Verify policies are working
SELECT schemaname, tablename, policyname, cmd, qual 
FROM pg_policies 
WHERE schemaname = 'public' 
AND tablename IN ('users', 'meals', 'meal_plans', 'meal_plan_items')
ORDER BY tablename, cmd;
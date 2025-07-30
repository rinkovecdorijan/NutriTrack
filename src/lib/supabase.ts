import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          created_at: string
          updated_at: string
          profile: {
            name: string
            age: number
            weight: number
            height: number
            activity_level: string
            calorie_goal: number
          }
        }
        Insert: {
          id?: string
          email: string
          created_at?: string
          updated_at?: string
          profile?: {
            name: string
            age: number
            weight: number
            height: number
            activity_level: string
            calorie_goal: number
          }
        }
        Update: {
          id?: string
          email?: string
          created_at?: string
          updated_at?: string
          profile?: {
            name: string
            age: number
            weight: number
            height: number
            activity_level: string
            calorie_goal: number
          }
        }
      }
      foods: {
        Row: {
          id: string
          name: string
          category: string
          calories_per_100g: number
          protein_per_100g: number
          carbs_per_100g: number
          fat_per_100g: number
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          category: string
          calories_per_100g: number
          protein_per_100g: number
          carbs_per_100g: number
          fat_per_100g: number
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          category?: string
          calories_per_100g?: number
          protein_per_100g?: number
          carbs_per_100g?: number
          fat_per_100g?: number
          created_at?: string
        }
      }
      meals: {
        Row: {
          id: string
          user_id: string
          name: string
          total_calories: number
          total_protein: number
          total_carbs: number
          total_fat: number
          meal_date: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          total_calories: number
          total_protein: number
          total_carbs: number
          total_fat: number
          meal_date: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          total_calories?: number
          total_protein?: number
          total_carbs?: number
          total_fat?: number
          meal_date?: string
          created_at?: string
        }
      }
      meal_ingredients: {
        Row: {
          id: string
          meal_id: string
          food_id: string
          quantity_grams: number
          calories: number
          protein: number
          carbs: number
          fat: number
        }
        Insert: {
          id?: string
          meal_id: string
          food_id: string
          quantity_grams: number
          calories: number
          protein: number
          carbs: number
          fat: number
        }
        Update: {
          id?: string
          meal_id?: string
          food_id?: string
          quantity_grams?: number
          calories?: number
          protein?: number
          carbs?: number
          fat?: number
        }
      }
      meal_plans: {
        Row: {
          id: string
          user_id: string
          name: string
          description?: string
          start_date: string
          end_date: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string
          start_date: string
          end_date: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string
          start_date?: string
          end_date?: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      meal_plan_items: {
        Row: {
          id: string
          meal_plan_id: string
          meal_id: string
          day_of_week: number
          meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack'
          planned_date: string
          is_completed: boolean
          completed_at?: string
        }
        Insert: {
          id?: string
          meal_plan_id: string
          meal_id: string
          day_of_week: number
          meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack'
          planned_date: string
          is_completed?: boolean
          completed_at?: string
        }
        Update: {
          id?: string
          meal_plan_id?: string
          meal_id?: string
          day_of_week?: number
          meal_type?: 'breakfast' | 'lunch' | 'dinner' | 'snack'
          planned_date?: string
          is_completed?: boolean
          completed_at?: string
        }
      }
      user_preferences: {
        Row: {
          id: string
          user_id: string
          preference_type: 'like' | 'dislike'
          item_type: 'meal' | 'ingredient' | 'cuisine'
          item_name: string
          confidence_score: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          preference_type: 'like' | 'dislike'
          item_type: 'meal' | 'ingredient' | 'cuisine'
          item_name: string
          confidence_score?: number
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          preference_type?: 'like' | 'dislike'
          item_type?: 'meal' | 'ingredient' | 'cuisine'
          item_name?: string
          confidence_score?: number
          created_at?: string
        }
      }
      shopping_lists: {
        Row: {
          id: string
          user_id: string
          meal_plan_id: string
          name: string
          items: {
            name: string
            quantity: string
            category: string
            is_purchased: boolean
          }[]
          is_completed: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          meal_plan_id: string
          name: string
          items: {
            name: string
            quantity: string
            category: string
            is_purchased: boolean
          }[]
          is_completed?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          meal_plan_id?: string
          name?: string
          items?: {
            name: string
            quantity: string
            category: string
            is_purchased: boolean
          }[]
          is_completed?: boolean
          created_at?: string
        }
      }
    }
  }
} 
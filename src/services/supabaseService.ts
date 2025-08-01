// Enhanced Supabase Service with Error Handling and Analytics
// Wraps Supabase operations with centralized error handling and performance tracking

import { supabase } from '../lib/supabase'
import { handleAsync, logger, ErrorType, ErrorSeverity } from '../utils/errorHandler'
import { trackApiCall } from './analyticsService'

export class SupabaseService {
  // Generic query wrapper with error handling and analytics
  async query<T>(
    operation: () => Promise<{ data: T | null; error: any }>,
    operationName: string,
    context?: Record<string, any>
  ): Promise<T | null> {
    const startTime = performance.now()
    
    const result = await handleAsync(
      async () => {
        const { data, error } = await operation()
        
        const duration = performance.now() - startTime
        
        // Track API call
        trackApiCall(
          operationName,
          'SELECT',
          duration,
          !error,
          error ? 400 : 200,
          error?.message
        )
        
        if (error) {
          throw this.createDatabaseError(error, operationName)
        }
        
        return data
      },
      {
        type: ErrorType.DATABASE,
        action: operationName,
        context: {
          ...context,
          table: this.extractTableFromOperation(operationName)
        }
      }
    )
    
    return result
  }

  // Generic mutation wrapper (INSERT, UPDATE, DELETE)
  async mutate<T>(
    operation: () => Promise<{ data: T | null; error: any }>,
    operationName: string,
    method: 'INSERT' | 'UPDATE' | 'DELETE' = 'INSERT',
    context?: Record<string, any>
  ): Promise<T | null> {
    const startTime = performance.now()
    
    const result = await handleAsync(
      async () => {
        const { data, error } = await operation()
        
        const duration = performance.now() - startTime
        
        // Track API call
        trackApiCall(
          operationName,
          method,
          duration,
          !error,
          error ? 400 : 200,
          error?.message
        )
        
        if (error) {
          throw this.createDatabaseError(error, operationName, method)
        }
        
        logger.info(`Database ${method.toLowerCase()} successful`, {
          operation: operationName,
          duration,
          recordsAffected: Array.isArray(data) ? data.length : data ? 1 : 0
        })
        
        return data
      },
      {
        type: ErrorType.DATABASE,
        action: operationName,
        context: {
          ...context,
          method,
          table: this.extractTableFromOperation(operationName)
        }
      }
    )
    
    return result
  }

  // User operations
  async getUser(userId: string) {
    return this.query(
      () => supabase.from('users').select('*').eq('id', userId).single(),
      'get_user',
      { userId }
    )
  }

  async updateUser(userId: string, updates: any) {
    return this.mutate(
      () => supabase.from('users').update(updates).eq('id', userId).select().single(),
      'update_user',
      'UPDATE',
      { userId, fields: Object.keys(updates) }
    )
  }

  // Food operations
  async getFoods(filters?: { category?: string; search?: string; limit?: number }) {
    return this.query(
      () => {
        let query = supabase.from('foods').select('*')
        
        if (filters?.category) {
          query = query.eq('category', filters.category)
        }
        
        if (filters?.search) {
          query = query.ilike('name', `%${filters.search}%`)
        }
        
        if (filters?.limit) {
          query = query.limit(filters.limit)
        }
        
        return query
      },
      'get_foods',
      { filters }
    )
  }

  async searchFoods(searchTerm: string, limit: number = 20) {
    return this.query(
      () => supabase
        .from('foods')
        .select('*')
        .or(`name.ilike.%${searchTerm}%,category.ilike.%${searchTerm}%`)
        .limit(limit),
      'search_foods',
      { searchTerm, limit }
    )
  }

  // Meal operations
  async createMeal(mealData: any) {
    return this.mutate(
      () => supabase.from('meals').insert(mealData).select().single(),
      'create_meal',
      'INSERT',
      { mealName: mealData.name, ingredientCount: mealData.ingredients?.length }
    )
  }

  async getUserMeals(userId: string, limit: number = 50) {
    return this.query(
      () => supabase
        .from('meals')
        .select(`
          *,
          meal_ingredients (
            *,
            foods (*)
          )
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit),
      'get_user_meals',
      { userId, limit }
    )
  }

  // Meal plan operations
  async createMealPlan(planData: any) {
    return this.mutate(
      () => supabase.from('meal_plans').insert(planData).select().single(),
      'create_meal_plan',
      'INSERT',
      { planName: planData.name, duration: planData.duration_days }
    )
  }

  async getUserMealPlans(userId: string) {
    return this.query(
      () => supabase
        .from('meal_plans')
        .select(`
          *,
          meal_plan_items (
            *,
            meals (
              *,
              meal_ingredients (
                *,
                foods (*)
              )
            )
          )
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false }),
      'get_user_meal_plans',
      { userId }
    )
  }

  async getActiveMealPlan(userId: string) {
    return this.query(
      () => supabase
        .from('meal_plans')
        .select(`
          *,
          meal_plan_items (
            *,
            meals (
              *,
              meal_ingredients (
                *,
                foods (*)
              )
            )
          )
        `)
        .eq('user_id', userId)
        .eq('is_active', true)
        .single(),
      'get_active_meal_plan',
      { userId }
    )
  }

  // Shopping list operations
  async createShoppingList(listData: any) {
    return this.mutate(
      () => supabase.from('shopping_lists').insert(listData).select().single(),
      'create_shopping_list',
      'INSERT',
      { listName: listData.name, itemCount: listData.items?.length }
    )
  }

  async updateShoppingList(listId: string, updates: any) {
    return this.mutate(
      () => supabase.from('shopping_lists').update(updates).eq('id', listId).select().single(),
      'update_shopping_list',
      'UPDATE',
      { listId }
    )
  }

  // Analytics and logging
  async logUserActivity(activityData: {
    user_id: string;
    activity_type: string;
    action: string;
    details?: any;
    session_id?: string;
  }) {
    return this.mutate(
      () => supabase.from('user_activity_log').insert(activityData),
      'log_user_activity',
      'INSERT',
      { activityType: activityData.activity_type }
    )
  }

  // User preferences
  async getUserPreferences(userId: string) {
    return this.query(
      () => supabase
        .from('user_preferences')
        .select('*')
        .eq('user_id', userId)
        .eq('is_active', true),
      'get_user_preferences',
      { userId }
    )
  }

  async updateUserPreference(preferenceData: any) {
    return this.mutate(
      () => supabase.from('user_preferences').upsert(preferenceData).select().single(),
      'update_user_preference',
      'INSERT',
      { 
        preferenceType: preferenceData.preference_type,
        itemType: preferenceData.item_type 
      }
    )
  }

  // Batch operations
  async batchInsert<T>(table: string, records: T[], batchSize: number = 100) {
    const results = []
    
    for (let i = 0; i < records.length; i += batchSize) {
      const batch = records.slice(i, i + batchSize)
      
      const result = await this.mutate(
        () => supabase.from(table).insert(batch).select(),
        `batch_insert_${table}`,
        'INSERT',
        { batchSize: batch.length, batchIndex: Math.floor(i / batchSize) }
      )
      
      if (result) {
        results.push(...(Array.isArray(result) ? result : [result]))
      }
    }
    
    return results
  }

  // Health check
  async healthCheck() {
    const startTime = performance.now()
    
    try {
      const { data, error } = await supabase
        .from('foods')
        .select('id')
        .limit(1)
      
      const duration = performance.now() - startTime
      
      if (error) {
        logger.error('Database health check failed', new Error(error.message))
        return false
      }
      
      logger.info('Database health check passed', { duration })
      return true
    } catch (error) {
      logger.error('Database health check error', error instanceof Error ? error : new Error(String(error)))
      return false
    }
  }

  // Private helper methods
  private createDatabaseError(error: any, operation: string, method?: string): Error {
    const errorMessage = error.message || 'Database operation failed'
    const context = {
      operation,
      method,
      code: error.code,
      details: error.details,
      hint: error.hint
    }
    
    logger.error(`Database error in ${operation}`, new Error(errorMessage), context)
    
    // Classify error type
    if (error.code === 'PGRST116') {
      return new Error('Record not found')
    } else if (error.code === '23505') {
      return new Error('This record already exists')
    } else if (error.code === '23503') {
      return new Error('Invalid reference to related data')
    } else if (error.code === '42501') {
      return new Error('Insufficient permissions')
    }
    
    return new Error(errorMessage)
  }

  private extractTableFromOperation(operationName: string): string {
    const parts = operationName.split('_')
    if (parts.length >= 2) {
      return parts[parts.length - 1]
    }
    return operationName
  }
}

// Create singleton instance
export const supabaseService = new SupabaseService()

// Export convenience functions
export const {
  getUser,
  updateUser,
  getFoods,
  searchFoods,
  createMeal,
  getUserMeals,
  createMealPlan,
  getUserMealPlans,
  getActiveMealPlan,
  createShoppingList,
  updateShoppingList,
  logUserActivity,
  getUserPreferences,
  updateUserPreference,
  batchInsert,
  healthCheck
} = supabaseService

export default supabaseService
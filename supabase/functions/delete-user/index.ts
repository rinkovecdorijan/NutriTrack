import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Create supabase admin client
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    // Get user from JWT token
    const authHeader = req.headers.get('Authorization')!
    const token = authHeader.replace('Bearer ', '')
    
    const { data: { user }, error: userError } = await supabaseAdmin.auth.getUser(token)
    
    if (userError || !user) {
      throw new Error('Unauthorized')
    }

    const userId = user.id

    console.log(`Starting account deletion for user: ${userId}`)

    // Delete user data from custom tables first (in correct order due to foreign keys)
    
    // 1. Delete meal plan items (references meal_plan_id and meal_id)
    const { error: mealPlanItemsError } = await supabaseAdmin
      .from('meal_plan_items')
      .delete()
      .in('meal_plan_id', 
        supabaseAdmin
          .from('meal_plans')
          .select('id')
          .eq('user_id', userId)
      )

    if (mealPlanItemsError) {
      console.warn('Error deleting meal plan items:', mealPlanItemsError.message)
    }

    // 2. Delete meal plans
    const { error: mealPlansError } = await supabaseAdmin
      .from('meal_plans')
      .delete()
      .eq('user_id', userId)

    if (mealPlansError) {
      console.warn('Error deleting meal plans:', mealPlansError.message)
    }

    // 3. Delete meals
    const { error: mealsError } = await supabaseAdmin
      .from('meals')
      .delete()
      .eq('user_id', userId)

    if (mealsError) {
      console.warn('Error deleting meals:', mealsError.message)
    }

    // 4. Delete user profile
    const { error: userDataError } = await supabaseAdmin
      .from('users')
      .delete()
      .eq('id', userId)

    if (userDataError) {
      console.warn('Error deleting user profile:', userDataError.message)
    }

    // 5. Finally, delete the auth user (this is the key part that client-side can't do)
    const { error: authDeleteError } = await supabaseAdmin.auth.admin.deleteUser(userId)
    
    if (authDeleteError) {
      console.error('Error deleting auth user:', authDeleteError.message)
      throw new Error('Failed to delete user account')
    }

    console.log(`Successfully deleted user account: ${userId}`)

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Account successfully deleted',
        userId 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )

  } catch (error) {
    console.error('Delete user error:', error)
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message || 'Failed to delete account' 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      },
    )
  }
})
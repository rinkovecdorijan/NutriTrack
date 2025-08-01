import { create } from 'zustand'
import { User, Session, AuthError } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { getRedirectUrl } from '../utils/auth'
import { authSecurityService } from '../services/authSecurityService'
import { securityService } from '../services/securityService'

type Profile = {
  name: string
  age?: number
  weight?: number
  height?: number
  activity_level?: string
  calorie_goal?: number
}

interface AuthState {
  user: User | null
  session: Session | null
  loading: boolean
  error: string | null
  clearError: () => void
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>
  signUp: (email: string, password: string, name: string) => Promise<{ error: AuthError | null }>
  signOut: () => Promise<{ error: AuthError | null }>
  signInWithGoogle: () => Promise<{ error: AuthError | null }>
  updateProfile: (profile: Profile) => Promise<{ error: Error | null }>
  deleteAccount: () => Promise<{ error: Error | null }>
  updatePassword: (newPassword: string) => Promise<{ error: AuthError | null }>
  exportUserData: () => Promise<{ data: any | null, error: Error | null }>
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  session: null,
  loading: true,
  error: null,

  clearError: () => set({ error: null }),

  signIn: async (email: string, password: string) => {
    set({ loading: true, error: null })
    
    try {
      // Security validation before attempting login
      const validationResult = await authSecurityService.validateLoginAttempt(email.trim(), password.trim())
      
      if (!validationResult.allowed) {
        set({ error: validationResult.reason || 'Login not allowed', loading: false })
        authSecurityService.recordLoginAttempt(email.trim(), false, { reason: validationResult.reason })
        return { error: { message: validationResult.reason || 'Login denied' } as AuthError }
      }

      // Log security actions if any
      if (validationResult.securityActions.length > 0) {
        securityService.logSecurityEvent({
          type: 'suspicious_login_pattern' as any,
          severity: 'medium',
          description: 'Security actions triggered during login',
          metadata: { email: email.trim(), actions: validationResult.securityActions },
          timestamp: new Date()
        })
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password.trim(),
      })
      
      if (error) {
        authSecurityService.recordLoginAttempt(email.trim(), false, { error: error.message })
        set({ error: error.message })
        return { error }
      }

      // Record successful login
      authSecurityService.recordLoginAttempt(email.trim(), true, { userId: data.user?.id })
      
      set({ 
        user: data.user, 
        session: data.session,
        loading: false 
      })
      return { error: null }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'An unknown error occurred'
      authSecurityService.recordLoginAttempt(email.trim(), false, { error: message })
      set({ error: message, loading: false })
      return { error: error as AuthError }
    }
  },

  signUp: async (email: string, password: string, name: string) => {
    set({ loading: true, error: null })
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: password.trim(),
        options: {
          data: {
            name: name.trim(),
          },
          emailRedirectTo: getRedirectUrl(),
        },
      })
      
      if (error) {
        set({ error: error.message })
        return { error }
      }
      
      set({ 
        user: data.user, 
        session: data.session,
        loading: false 
      })
      return { error: null }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'An unknown error occurred'
      set({ error: message, loading: false })
      return { error: error as AuthError }
    }
  },

  signOut: async () => {
    set({ loading: true, error: null })
    try {
      const { error } = await supabase.auth.signOut()
      set({ 
        user: null, 
        session: null, 
        loading: false 
      })
      return { error }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to sign out'
      set({ error: message, loading: false })
      return { error: error as AuthError }
    }
  },

  signInWithGoogle: async () => {
    set({ loading: true, error: null })
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: getRedirectUrl(),
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      })
      
      if (error) {
        set({ error: error.message })
        return { error }
      }
      
      set({ loading: false })
      return { error: null }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to sign in with Google'
      set({ error: message, loading: false })
      return { error: error as AuthError }
    }
  },

  updateProfile: async (profile: Profile) => {
    set({ loading: true, error: null })
    const userId = get().user?.id
    
    if (!userId) {
      const error = new Error('User not authenticated')
      set({ error: error.message, loading: false })
      return { error }
    }
    
    try {
      const { error } = await supabase
        .from('users')
        .upsert({
          id: userId,
          email: get().user?.email || '',
          profile,
          updated_at: new Date().toISOString(),
        })
      
      if (error) {
        set({ error: error.message })
        return { error: new Error(error.message) }
      }
      
      // Update local user data
      const currentUser = get().user
      if (currentUser) {
        set({ 
          user: {
            ...currentUser,
            user_metadata: { ...currentUser.user_metadata, ...profile }
          },
          loading: false 
        })
      }
      
      return { error: null }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update profile'
      set({ error: message, loading: false })
      return { error: error as Error }
    }
  },

  deleteAccount: async () => {
    set({ loading: true, error: null })
    const user = get().user
    const session = get().session
    
    if (!user || !session) {
      const error = new Error('User not authenticated')
      set({ error: error.message, loading: false })
      return { error }
    }
    
    try {
      // Clear any localStorage data for this user first
      try {
        const keys = Object.keys(localStorage);
        keys.forEach(key => {
          if (key.includes(user.id)) {
            localStorage.removeItem(key);
          }
        });
      } catch (e) {
        console.warn('Error clearing localStorage:', e);
      }

      // Try edge function first, fallback to manual cleanup if not available
      let edgeFunctionSuccess = false;
      
      try {
        const { data, error: deleteError } = await supabase.functions.invoke('delete-user', {
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
          body: { userId: user.id }
        })

        if (!deleteError && data?.success) {
          console.log('Account successfully deleted via edge function')
          edgeFunctionSuccess = true;
        } else {
          console.warn('Edge function failed or not deployed, using fallback cleanup')
        }
      } catch (edgeError) {
        console.warn('Edge function not available, using fallback cleanup:', edgeError)
      }

      // Fallback: Manual cleanup if edge function failed
      if (!edgeFunctionSuccess) {
        console.log('Performing manual account cleanup...')
        
        // Delete user data from custom tables (best effort)
        // First get meal plan IDs to delete related items
        const { data: mealPlans } = await supabase
          .from('meal_plans')
          .select('id')
          .eq('user_id', user.id)
        
        const mealPlanIds = mealPlans?.map(plan => plan.id) || []
        
        await Promise.allSettled([
          // Delete meal plan items if we have meal plan IDs
          mealPlanIds.length > 0 
            ? supabase.from('meal_plan_items').delete().in('meal_plan_id', mealPlanIds)
            : Promise.resolve(),
          // Delete meal plans
          supabase.from('meal_plans').delete().eq('user_id', user.id),
          // Delete meals
          supabase.from('meals').delete().eq('user_id', user.id),
          // Delete user profile
          supabase.from('users').delete().eq('id', user.id)
        ])

        // Sign out the user (auth user will remain but with no data)
        await supabase.auth.signOut()
        console.log('Manual cleanup completed - user signed out')
      }
      
      // Clear local state
      set({ 
        user: null, 
        session: null, 
        loading: false 
      })
      
      return { error: null }
    } catch (error) {
      console.error('Delete account error:', error)
      const message = error instanceof Error ? error.message : 'Failed to delete account'
      set({ error: message, loading: false })
      return { error: error as Error }
    }
  },

  updatePassword: async (newPassword: string) => {
    set({ loading: true, error: null })
    
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      })
      
      if (error) {
        set({ error: error.message, loading: false })
        return { error }
      }
      
      set({ loading: false })
      return { error: null }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update password'
      set({ error: message, loading: false })
      return { error: error as AuthError }
    }
  },

  exportUserData: async () => {
    set({ loading: true, error: null })
    const userId = get().user?.id
    
    if (!userId) {
      const error = new Error('User not authenticated')
      set({ error: error.message, loading: false })
      return { data: null, error }
    }
    
    try {
      // Get user profile
      const { data: profile, error: profileError } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single()

      // Get meal plans
      const { data: mealPlans, error: plansError } = await supabase
        .from('meal_plans')
        .select(`
          *,
          meal_plan_items (
            *,
            meals (*)
          )
        `)
        .eq('user_id', userId)

      // Get all meals
      const { data: meals, error: mealsError } = await supabase
        .from('meals')
        .select('*')
        .eq('user_id', userId)

      const exportData = {
        user: get().user,
        profile: profile || null,
        mealPlans: mealPlans || [],
        meals: meals || [],
        exportDate: new Date().toISOString(),
        errors: {
          profile: profileError?.message,
          mealPlans: plansError?.message,
          meals: mealsError?.message
        }
      }
      
      set({ loading: false })
      return { data: exportData, error: null }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to export data'
      set({ error: message, loading: false })
      return { data: null, error: error as Error }
    }
  },
}))

// Initialize auth state
const initializeAuth = async () => {
  try {
    // Check if we have auth tokens in URL hash first
    if (typeof window !== 'undefined' && window.location.hash && window.location.hash.includes('access_token')) {
      // Processing OAuth tokens silently for security
      
      // Extract tokens from URL hash
      const hashParams = new URLSearchParams(window.location.hash.substring(1))
      const accessToken = hashParams.get('access_token')
      const refreshToken = hashParams.get('refresh_token')
      
      if (accessToken && refreshToken) {
        try {
          // Set the session using the tokens
          const { data, error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken
          })
          
          if (error) {
            console.error('Error setting session from tokens:', error)
          } else if (data.session) {
            // Session set successfully from OAuth tokens
            useAuthStore.setState({ 
              session: data.session, 
              user: data.session.user, 
              loading: false,
              error: null
            })
            
            // Clean up the URL by removing the hash to prevent reprocessing
            if (typeof window !== 'undefined') {
              window.history.replaceState(null, '', window.location.pathname)
            }
            return
          }
        } catch (error) {
          console.error('Error processing OAuth tokens:', error)
        }
      }
    }

    // Fallback: try to get existing session
    const { data: { session }, error } = await supabase.auth.getSession()
    
    if (error) {
      console.error('Error getting session:', error)
      throw error
    }

    useAuthStore.setState({ 
      session, 
      user: session?.user ?? null, 
      loading: false,
      error: null
    })
  } catch (error) {
    console.error('Error initializing auth:', error)
    useAuthStore.setState({ 
      session: null, 
      user: null, 
      loading: false,
      error: 'Failed to initialize authentication'
    })
  }
}

// Set up auth state listener
const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
  if (event === 'SIGNED_IN' && session?.user) {
    // Handle successful sign in (including OAuth)
    useAuthStore.setState({ 
      session, 
      user: session.user,
      loading: false,
      error: null
    })
  } else if (event === 'SIGNED_OUT') {
    // Handle sign out - clear all state
    useAuthStore.setState({ 
      session: null, 
      user: null,
      loading: false,
      error: null
    })
  } else {
    // Handle other events
    useAuthStore.setState({ 
      session, 
      user: session?.user ?? null,
      loading: false,
      error: useAuthStore.getState().error
    })
  }
})

// Initialize auth when store is first used
initializeAuth()

// Cleanup subscription when component unmounts
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    subscription?.unsubscribe()
  })
}
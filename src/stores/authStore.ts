import { create } from 'zustand'
import { User, Session, AuthError } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { getRedirectUrl } from '../utils/auth'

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
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password.trim(),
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
}))

// Initialize auth state
const initializeAuth = async () => {
  try {
    // Check if we have auth tokens in URL hash first
    if (typeof window !== 'undefined' && window.location.hash && window.location.hash.includes('access_token')) {
      console.log('OAuth tokens detected in URL, processing...')
      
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
            console.log('Successfully set session from OAuth tokens')
            useAuthStore.setState({ 
              session: data.session, 
              user: data.session.user, 
              loading: false,
              error: null
            })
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
  console.log('Auth state change:', event, session?.user?.id)
  
  if (event === 'SIGNED_IN' && session?.user) {
    // Handle successful sign in (including OAuth)
    useAuthStore.setState({ 
      session, 
      user: session.user,
      loading: false,
      error: null
    })
  } else if (event === 'SIGNED_OUT') {
    // Handle sign out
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
// Authentication utilities for handling different environments

export const getRedirectUrl = () => {
  // In development
  if (typeof window !== 'undefined') {
    const origin = window.location.origin;
    
    // Handle localhost development
    if (origin.includes('localhost') || origin.includes('127.0.0.1')) {
      return `${origin}/dashboard`;
    }
    
    // Handle Vercel deployment and other production domains
    return `${origin}/dashboard`;
  }
  
  // Fallback for SSR
  return '/dashboard';
};

export const getSiteUrl = () => {
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  
  // This will be replaced with actual domain in production
  return process.env.NODE_ENV === 'production' 
    ? 'https://your-app.vercel.app' 
    : 'http://localhost:3000';
};
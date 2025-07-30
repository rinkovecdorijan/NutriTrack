// Authentication utilities for handling different environments

export const getRedirectUrl = () => {
  // In development
  if (typeof window !== 'undefined') {
    const origin = window.location.origin;
    
    // Handle localhost development
    if (origin.includes('localhost') || origin.includes('127.0.0.1')) {
      return `${origin}/`;
    }
    
    // Handle Vercel deployment and other production domains
    return `${origin}/`;
  }
  
  // Fallback for SSR
  return '/';
};

export const getSiteUrl = () => {
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  
  // Dynamic URL detection for production
  return import.meta.env.MODE === 'production' 
    ? (import.meta.env.VITE_SITE_URL || 'https://nutritrack.vercel.app')
    : 'http://localhost:3000';
};
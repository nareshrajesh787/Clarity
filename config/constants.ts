import Constants from 'expo-constants';

// Environment configuration
const getEnvConfig = () => {
  // In production, these should come from environment variables
  // For now, we'll use Constants.expoConfig.extra or fallback to defaults
  const extra = Constants.expoConfig?.extra || {};
  
  return {
    API_BASE_URL: extra.API_BASE_URL || process.env.EXPO_PUBLIC_API_BASE_URL || 'https://cong.adiavi.com/api',
    GEMINI_API_KEY: extra.GEMINI_API_KEY || process.env.EXPO_PUBLIC_GEMINI_API_KEY || '',
  };
};

export const CONFIG = getEnvConfig();

// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    SIGNUP: '/auth/signup',
    PROFILE: '/auth/profile',
    LOGOUT: '/auth/logout',
  },
  JOURNAL: {
    ENTRIES: '/journal/entries',
    ENTRY: (id: string | number) => `/journal/entries/${id}`,
    ANALYTICS: '/journal/analytics',
  },
} as const;

// Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'authToken',
  USER_PROFILE: 'userProfile',
} as const;

// Validation Constants
export const VALIDATION = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  MIN_PASSWORD_LENGTH: 8,
  MAX_PASSWORD_LENGTH: 128,
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection and try again.',
  INVALID_EMAIL: 'Please enter a valid email address.',
  INVALID_PASSWORD: 'Password must be at least 8 characters long.',
  PASSWORDS_DONT_MATCH: 'Passwords do not match.',
  LOGIN_FAILED: 'Invalid email or password. Please try again.',
  SIGNUP_FAILED: 'Unable to create account. Please try again.',
  AUTH_REQUIRED: 'Please log in to continue.',
  GENERIC_ERROR: 'Something went wrong. Please try again.',
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Welcome back!',
  SIGNUP_SUCCESS: 'Account created successfully!',
  ENTRY_SAVED: 'Your mood entry has been saved!',
  ENTRY_DELETED: 'Entry deleted successfully.',
} as const;


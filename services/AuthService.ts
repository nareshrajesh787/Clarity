import AsyncStorage from '@react-native-async-storage/async-storage';
import { CONFIG, API_ENDPOINTS, STORAGE_KEYS, ERROR_MESSAGES } from '../config/constants';
import Logger from '../utils/logger';

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

class AuthService {
  private static readonly API_BASE_URL = CONFIG.API_BASE_URL;

  static async login(email: string, password: string): Promise<AuthResponse> {
    try {
      const response = await fetch(`${this.API_BASE_URL}${API_ENDPOINTS.AUTH.LOGIN}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || ERROR_MESSAGES.LOGIN_FAILED);
      }

      // Store token in AsyncStorage
      if (data.token) {
        await this.storeToken(data.token);
      }

      return data;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error(ERROR_MESSAGES.NETWORK_ERROR);
    }
  }

  static async signup(email: string, password: string, firstName: string, lastName: string): Promise<AuthResponse> {
    try {
      const response = await fetch(`${this.API_BASE_URL}${API_ENDPOINTS.AUTH.SIGNUP}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, firstName, lastName }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || ERROR_MESSAGES.SIGNUP_FAILED);
      }

      // Store token in AsyncStorage
      if (data.token) {
        await this.storeToken(data.token);
      }

      return data;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error(ERROR_MESSAGES.NETWORK_ERROR);
    }
  }

  static async getProfile(): Promise<{ user: User }> {
    try {
      const token = await this.getToken();
      if (!token) {
        throw new Error(ERROR_MESSAGES.AUTH_REQUIRED);
      }

      const response = await fetch(`${this.API_BASE_URL}${API_ENDPOINTS.AUTH.PROFILE}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get profile');
      }

      return data;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error(ERROR_MESSAGES.NETWORK_ERROR);
    }
  }

  static async logout(): Promise<void> {
    try {
      await this.removeToken();
    } catch (error) {
      // Log error but don't throw - logout should always succeed
      Logger.error('Error during logout', error);
    }
  }

  static async storeToken(token: string): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
    } catch (error) {
      Logger.error('Error storing token', error);
      throw new Error('Failed to store authentication token');
    }
  }

  static async getToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    } catch (error) {
      Logger.error('Error getting token', error);
      return null;
    }
  }

  static async removeToken(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    } catch (error) {
      Logger.error('Error removing token', error);
      throw new Error('Failed to remove authentication token');
    }
  }

  static async isAuthenticated(): Promise<boolean> {
    try {
      const token = await this.getToken();
      return !!token;
    } catch (error) {
      Logger.error('Error checking authentication', error);
      return false;
    }
  }
}

export default AuthService;


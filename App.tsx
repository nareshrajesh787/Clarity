import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Alert } from 'react-native';
import LoginScreen from './screens/LoginScreen';
import SignupScreen from './screens/SignupScreen';
import CameraScreen from './screens/CameraScreen';
import CalendarScreen from './screens/CalendarScreen';
import AnalyticsScreen from './screens/AnalyticsScreen';
import SettingsScreen from './screens/SettingsScreen';
import AuthService, { User } from './services/AuthService';

const Stack = createStackNavigator();

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [currentScreen, setCurrentScreen] = useState('camera');
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Check if user is already authenticated on app start
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const isAuthenticated = await AuthService.isAuthenticated();
      if (isAuthenticated) {
        const profileData = await AuthService.getProfile();
        setCurrentUser(profileData.user);
        setIsLoggedIn(true);
      }
    } catch (error) {
      // Silently fail auth check - user will see login screen
      // Error is logged but not shown to user
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      const response = await AuthService.login(email, password);
      setCurrentUser(response.user);
      setIsLoggedIn(true);
      Alert.alert('Success', 'Login successful!');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed. Please try again.';
      Alert.alert('Login Failed', message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (email: string, password: string, firstName: string, lastName: string) => {
    try {
      setIsLoading(true);
      const response = await AuthService.signup(email, password, firstName, lastName);
      setCurrentUser(response.user);
      setIsLoggedIn(true);
      setShowSignup(false);
      Alert.alert('Success', 'Account created successfully!');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Signup failed. Please try again.';
      Alert.alert('Signup Failed', message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToLogin = () => {
    setShowSignup(false);
  };

  const handleLogout = async () => {
    try {
      await AuthService.logout();
      setIsLoggedIn(false);
      setShowSignup(false);
      setCurrentScreen('camera');
      setCurrentUser(null);
    } catch (error) {
      // Logout errors are handled silently
    }
  };

  const handleNavigateToCalendar = () => {
    setCurrentScreen('calendar');
  };

  const handleNavigateToAnalytics = () => {
    setCurrentScreen('analytics');
  };

  const handleNavigateToSettings = () => {
    setCurrentScreen('settings');
  };

  const handleBackToCamera = () => {
    setCurrentScreen('camera');
  };

  const handleDataUpdated = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="light" translucent />
        {isLoggedIn ? (
          currentScreen === 'calendar' ? (
            <CalendarScreen 
              key={refreshKey}
              onBack={handleBackToCamera} 
              onNavigateToCamera={handleBackToCamera} 
              onNavigateToAnalytics={handleNavigateToAnalytics} 
              onNavigateToSettings={handleNavigateToSettings} 
            />
          ) : currentScreen === 'analytics' ? (
            <AnalyticsScreen 
              key={refreshKey}
              onNavigateToCamera={handleBackToCamera} 
              onNavigateToCalendar={handleNavigateToCalendar} 
              onNavigateToSettings={handleNavigateToSettings} 
            />
          ) : currentScreen === 'settings' ? (
            <SettingsScreen 
              onNavigateToCamera={handleBackToCamera} 
              onNavigateToCalendar={handleNavigateToCalendar} 
              onNavigateToAnalytics={handleNavigateToAnalytics}
              onLogout={handleLogout}
              currentUser={currentUser}
            />
          ) : (
            <CameraScreen 
              onLogout={handleLogout} 
              onNavigateToCalendar={handleNavigateToCalendar} 
              onNavigateToAnalytics={handleNavigateToAnalytics} 
              onNavigateToSettings={handleNavigateToSettings}
              onDataUpdated={handleDataUpdated}
            />
          )
        ) : showSignup ? (
          <SignupScreen onSignup={handleSignup} onLogin={handleBackToLogin} isLoading={isLoading} />
        ) : (
          <LoginScreen onLogin={handleLogin} onSignup={() => setShowSignup(true)} isLoading={isLoading} />
        )}
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
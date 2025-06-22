import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import MainNavigator from './MainNavigator';
import AuthNavigator from './AuthNavigator';
import { navigationRef } from '../utils/NavigationService';

const AppNavigator = () => {
  const { isAuthenticated, onboardingCompleted } = useAuth();
  return (
    <NavigationContainer
      ref={navigationRef}
      onReady={() => {
        console.log('Navigation is ready');
      }}
    >
      {(isAuthenticated && onboardingCompleted) ? <MainNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
};

export default AppNavigator;
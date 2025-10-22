import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import MainStackNavigator from './MainStackNavigator';
import AuthNavigator from './AuthNavigator';
import { navigationRef } from '../utils/NavigationService';
import GlobalBottomSheet from '../components/ui/GlobalBottomSheet';

const AppNavigator = () => {
  const { isAuthenticated, onboardingCompleted } = useAuth();
  console.log("isAuthenticated", isAuthenticated, "onboardingCompleted", onboardingCompleted)
  return (
    <>
      <NavigationContainer
        ref={navigationRef}
        onReady={() => {
          console.log('Navigation is ready');
        }}
      >
        {(isAuthenticated && onboardingCompleted) ? <MainStackNavigator /> : <AuthNavigator />}
      </NavigationContainer>
      <GlobalBottomSheet />
    </>
  );
};

export default AppNavigator;
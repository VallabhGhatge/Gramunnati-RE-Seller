import React, { useEffect, useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from '../screens/auth/LoginScreen';
import LanguageScreen from '../screens/auth/LanguageScreen';
import SwipeableSplashScreen from '../screens/auth/SwipeableSplashScreen';
import OtpScreen from '../screens/auth/OtpScreen';
import SuccessScreen from '../components/common/SuccessScreen';
import OnboardingScreen from '../screens/onboarding/OnboardingScreen';
import { AuthStackParamList } from '../types/auth-stack-param.type';
import { storage } from '../hooks/useMMKVStorage';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const Stack = createNativeStackNavigator<AuthStackParamList>();

const LANGUAGE_KEY = 'APP_LANGUAGE';

const AuthNavigator = () => {
  const [initialRoute, setInitialRoute] = useState<keyof AuthStackParamList | null>(null);
  const { isAuthenticated } = useAuth();
  const { currentLanguage } = useLanguage();

  useEffect(() => {
    const determineInitialRoute = () => {
      const lang = storage.getString(LANGUAGE_KEY);
      console.log("LANG from storage:", lang);
      console.log("Current language from context:", currentLanguage);
      console.log("Is authenticated:", isAuthenticated);
      
      if (!lang) {
        // No language selected - show language selection screen
        setInitialRoute('LanguageScreen');
      } else if (isAuthenticated) { 
        // User is authenticated - go to onboarding
        setInitialRoute('OnboardingScreen');
      } else {
        // Language is selected but user not authenticated - go to login
        setInitialRoute('LoginScreen');
      }
    };

    determineInitialRoute();
  }, [isAuthenticated, currentLanguage]);

  if (!initialRoute) return null;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName={initialRoute}>
      <Stack.Screen name="LanguageScreen" component={LanguageScreen} />
      <Stack.Screen name="LoginScreen" component={LoginScreen} />
      <Stack.Screen name="OtpScreen" component={OtpScreen} />
      <Stack.Screen name="SuccessScreen" component={SuccessScreen} />
      <Stack.Screen name="OnboardingScreen" component={OnboardingScreen} />
    </Stack.Navigator>
  );
};

export default AuthNavigator;

import { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type AuthStackParamList = {
  LanguageScreen: undefined;
  LoginScreen: undefined;
  OtpScreen: {
    phone: string;
  };
  SuccessScreen: {
    title?: string;
    subtitle?: string;
    buttonText?: string;
  };
  OnboardingScreen: undefined;
  SplashScreen1: undefined;
  SplashScreen2: undefined;
  SwipeableSplashScreen: undefined;
  ProfileSetupScreen: undefined;
  MainApp: undefined;
};

export type AuthNavigationProps = NativeStackNavigationProp<AuthStackParamList>;
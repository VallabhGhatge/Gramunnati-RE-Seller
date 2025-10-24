import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { useGetMeQuery, useUpdateBasicDetailsMutation } from '../redux/apis/auth.api';
import { changeLanguage } from '../i18n';
import { storage } from '../hooks/useMMKVStorage';

const LANGUAGE_KEY = 'APP_LANGUAGE';

interface LanguageContextType {
  currentLanguage: string;
  changeAppLanguage: (language: string) => Promise<void>;
  isLoading: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [currentLanguage, setCurrentLanguage] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  
  const { data: userData } = useGetMeQuery(undefined, {
    skip: !isAuthenticated,
  });
  
  const [updateBasicDetails] = useUpdateBasicDetailsMutation();

  // Initialize language from storage or user data
  useEffect(() => {
    const initializeLanguage = () => {
      console.log('🌐 LanguageContext: Initializing language...');
      console.log('🌐 isAuthenticated:', isAuthenticated);
      console.log('🌐 userData:', userData?.r?.data?.basicDetails?.language);
      
      if (isAuthenticated && userData?.r?.data?.basicDetails?.language) {
        // If user is logged in and has language in profile, use that
        const userLanguage = userData.r.data.basicDetails.language;
        console.log('🌐 Using user language from profile:', userLanguage);
        setCurrentLanguage(userLanguage);
        changeLanguage(userLanguage);
        storage.set(LANGUAGE_KEY, userLanguage);
        setIsInitialized(true);
      } else {
        // If not logged in, check if language is already stored
        const storedLanguage = storage.getString(LANGUAGE_KEY);
        console.log('🌐 Stored language:', storedLanguage);
        
        if (storedLanguage) {
          // Language is already selected, use it
          console.log('🌐 Using stored language:', storedLanguage);
          setCurrentLanguage(storedLanguage);
          changeLanguage(storedLanguage);
          setIsInitialized(true);
        } else {
          // No language selected yet, don't initialize with default
          // This allows AuthNavigator to show LanguageScreen for first-time users
          console.log('🌐 No language selected - first time user');
          setIsInitialized(true);
        }
      }
    };

    initializeLanguage();
  }, [isAuthenticated, userData]);

  const changeAppLanguage = async (language: string) => {
    setIsLoading(true);
    try {
      // Update local state and storage immediately for instant UI update
      setCurrentLanguage(language);
      changeLanguage(language);
      storage.set(LANGUAGE_KEY, language);

      // If user is authenticated, update language in backend
      if (isAuthenticated && userData?.r?.data?.basicDetails) {
        const basicDetails = userData.r.data.basicDetails;
        await updateBasicDetails({
          firstName: basicDetails.firstName,
          lastName: basicDetails.lastName,
          email: basicDetails.email,
          sellerType:userData.r.data.shopDetails.sellerType,
          language: language,
          
        }).unwrap();
      }
    } catch (error) {
      console.error('Failed to update language:', error);
      // Revert on error
      const previousLanguage = storage.getString(LANGUAGE_KEY) || 'en';
      setCurrentLanguage(previousLanguage);
      changeLanguage(previousLanguage);
    } finally {
      setIsLoading(false);
    }
  };

  const value: LanguageContextType = {
    currentLanguage: currentLanguage || 'en', // Provide fallback for first-time users
    changeAppLanguage,
    isLoading,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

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
  const [currentLanguage, setCurrentLanguage] = useState<string>('en');
  const [isLoading, setIsLoading] = useState(false);
  
  const { data: userData } = useGetMeQuery(undefined, {
    skip: !isAuthenticated,
  });
  
  const [updateBasicDetails] = useUpdateBasicDetailsMutation();

  // Initialize language from storage or user data
  useEffect(() => {
    const initializeLanguage = () => {
      if (isAuthenticated && userData?.r?.data?.basicDetails?.language) {
        // If user is logged in and has language in profile, use that
        const userLanguage = userData.r.data.basicDetails.language;
        setCurrentLanguage(userLanguage);
        changeLanguage(userLanguage);
        storage.set(LANGUAGE_KEY, userLanguage);
      } else {
        // If not logged in or no language in profile, use stored language
        const storedLanguage = storage.getString(LANGUAGE_KEY) || 'en';
        setCurrentLanguage(storedLanguage);
        changeLanguage(storedLanguage);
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
    currentLanguage,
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

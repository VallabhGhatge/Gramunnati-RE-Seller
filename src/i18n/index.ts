import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './translations/en';
import hi from './translations/hi';
import mr from './translations/mr';
import { storage } from '../hooks/useMMKVStorage';

const LANGUAGE_KEY = 'APP_LANGUAGE';

const resources = {
  en: { translation: en },
  hi: { translation: hi },
  mr: { translation: mr },
};

// Get the stored language, but don't default to 'en' for first-time users
const storedLanguage = storage.getString(LANGUAGE_KEY);

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: storedLanguage || 'en', // Use stored language or fallback to 'en' for i18n initialization
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

export const changeLanguage = (language: string) => {
  i18n.changeLanguage(language);
  storage.set(LANGUAGE_KEY, language);
};

export const getCurrentLanguage = () => {
  return i18n.language || storage.getString(LANGUAGE_KEY) || 'en';
};

export default i18n; 
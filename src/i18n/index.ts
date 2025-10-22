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

// Get the stored language or default to 'en'
const storedLanguage = storage.getString(LANGUAGE_KEY) || 'en';

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: storedLanguage,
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
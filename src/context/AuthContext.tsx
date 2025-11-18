import React, {createContext, useContext, ReactNode, useEffect} from 'react';
import {clearMMKVStorage, useMMKVStorage} from '../hooks/useMMKVStorage';
import {StorageToken} from '../types/token.type';
import { persistor, store } from '../redux/store';
import { Platform } from 'react-native';
// import { cpcrmApi } from '../redux/apis/cpcrm.api';
import { useAppSelector } from '../redux/hooks';
import { useGetMe } from '../hooks/useGetMe';
import { storage } from '../hooks/useMMKVStorage';

interface AuthContextType {
  isAuthenticated: boolean;
  onboardingCompleted:boolean;
  login: (tokens: StorageToken) => void;
  setupFCMToken: (token: string) => void;
  setonboardingstatus: (status: boolean) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

let globalLogout: (() => void) | null = null;

export const AuthProvider: React.FC<{children: ReactNode}> = ({children}) => {
  // const [user, setUser] = useState<string | null>(null);
  // const cpId = useAppSelector(state=>state.cp.cpId)

  const {
    value: accessToken,
    setStoredValue: setAccessToken,
    removeStoredValue: removeAccessToken,
  } = useMMKVStorage<string | null>('accessToken', null);

  const {
    setStoredValue: setRefreshToken,
    removeStoredValue: removeRefreshToken,
  } = useMMKVStorage<string | null>('refreshToken', null);

  const {
    value: storedIsAuthenticated,
    setStoredValue: setIsAuthenticated,
    removeStoredValue: removeIsAuthenticated,
  } = useMMKVStorage<boolean | null>('isAuthenticated', false);

  const {
    value: storedonboardingCompleted,
    setStoredValue: setonboardingCompleted,
    removeStoredValue: removeonboardingCompleted,
  } = useMMKVStorage<boolean | null>('onboardingCompleted', null);
  
  const {
    value: storedFCMToken,
    setStoredValue: setFCMToken,
    removeStoredValue: removeFCMToken,
  } = useMMKVStorage<string | null>('FCMToken', null);

  // const {
  //   value: storedCpID,
  //   setStoredValue: setCpID,
  //   removeStoredValue: removeCpID,
  // } = useMMKVStorage<boolean | null>('cpID', false);

  const isAuthenticated = Boolean(storedIsAuthenticated);
  const onboardingCompleted = Boolean(storedonboardingCompleted);

  // Get user data when authenticated - skip if not authenticated
  const { userData, isLoading: isLoadingUser, refetch: refetchUserData } = useGetMe(!isAuthenticated);

  useEffect(() => {
    setIsAuthenticated(!!accessToken);
  }, [accessToken, setIsAuthenticated]);

  // Refetch user data when authentication state changes to true
  useEffect(() => {
    if (isAuthenticated && accessToken) {
      console.log('🔄 User authenticated, fetching user data...');
      // Small delay to ensure token is set in storage and available for API calls
      const timer = setTimeout(() => {
        refetchUserData();
      }, 100);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, accessToken]);

  // ✅ Login function: Stores user + tokens
  const login = async (tokens: StorageToken) => {
    const {accessToken, refreshToken} = tokens;
    await setAccessToken(accessToken);
    await setRefreshToken(refreshToken ? refreshToken : '');
    await setIsAuthenticated(true);
    // getMe will be automatically called via the useEffect above
  };

  const setupFCMToken = async(token: string) => {
    await setFCMToken(token);
  }

  const setonboardingstatus = async(status: boolean) => {
    await setonboardingCompleted(status)
  }

  // ✅ Logout function: Clears user + tokens but preserves onboarding status and language
  const logout = async () => {
    // Store the onboarding status and language before clearing
    const onboardingStatus = storedonboardingCompleted;
    const languageStatus = storage.getString('APP_LANGUAGE');
    
    // Reset redux state
    store.dispatch({ type: 'RESET_APP' }); 
    await persistor.purge();
    
    // Clear authentication-related storage
    removeAccessToken();
    removeRefreshToken();
    removeIsAuthenticated();
    removeFCMToken();
    removeonboardingCompleted()
    
    // Restore onboarding status
    // if (onboardingStatus !== null && onboardingStatus !== undefined) {
    //   await setonboardingCompleted(onboardingStatus);
    // }
    
    // Restore language status
    if (languageStatus) {
      storage.set('APP_LANGUAGE', languageStatus);
    }
    
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Optional: trigger a hard reset of the app if needed
    if (Platform.OS === 'ios') {
      // RNExitApp.exitApp();
    } else {
      // BackHandler.exitApp();
    }
  };

  useEffect(() => {
    globalLogout = logout;
  }, []);

  return (
    <AuthContext.Provider value={{isAuthenticated, onboardingCompleted, login, logout, setupFCMToken, setonboardingstatus}}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

export const triggerLogout = () => {
  if (globalLogout) {
    globalLogout();
  }
};

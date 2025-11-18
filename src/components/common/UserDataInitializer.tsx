import React, { useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useGetMe } from '../../hooks/useGetMe';

interface UserDataInitializerProps {
  children: React.ReactNode;
}

const UserDataInitializer: React.FC<UserDataInitializerProps> = ({ children }) => {
  const { isAuthenticated, logout } = useAuth();
  const { userData, isLoading, error, refetch } = useGetMe();

  useEffect(() => {
    // Only fetch user data if user is authenticated
    if (isAuthenticated) {
      console.log('🔄 Fetching user data...');
    }
  }, [isAuthenticated]);

  useEffect(() => {
    // Handle authentication errors
    if (isAuthenticated && error) {
      console.error('❌ Error loading user data:', error);
      
      // Check if it's an authentication error (401, 403, or token-related)
      const isAuthError = error && (
        (error as any)?.status === 401 || 
        (error as any)?.status === 403 ||
        (error as any)?.data?.s?.c === 401 ||
        (error as any)?.data?.s?.c === 403
      );

      if (isAuthError) {
        console.log('🔐 Authentication error detected, logging out user...');
        logout();
      }
    }
  }, [isAuthenticated, error, logout]);

  // You can add loading states or error handling here if needed
  if (isAuthenticated && isLoading) {
    // You can return a loading component here if needed
    console.log('⏳ Loading user data...');
  }

  return <>{children}</>;
};

export default UserDataInitializer; 
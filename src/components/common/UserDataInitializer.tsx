import React, { useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useGetMe } from '../../hooks/useGetMe';

interface UserDataInitializerProps {
  children: React.ReactNode;
}

const UserDataInitializer: React.FC<UserDataInitializerProps> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { userData, isLoading, error, refetch } = useGetMe();

  useEffect(() => {
    // Only fetch user data if user is authenticated
    if (isAuthenticated) {
      console.log('🔄 Fetching user data...');
    }
  }, [isAuthenticated]);

  // You can add loading states or error handling here if needed
  if (isAuthenticated && isLoading) {
    // You can return a loading component here if needed
    console.log('⏳ Loading user data...');
  }

  if (isAuthenticated && error) {
    console.error('❌ Error loading user data:', error);
  }

  return <>{children}</>;
};

export default UserDataInitializer; 
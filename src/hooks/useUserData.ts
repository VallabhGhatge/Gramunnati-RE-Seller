import { useAppSelector } from '../redux/hooks';

export const useUserData = () => {
  const userData = useAppSelector((state) => state.auth.userData);
  
  return {
    userData,
    isUserDataLoaded: !!userData,
  };
}; 
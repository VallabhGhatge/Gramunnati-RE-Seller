import { useEffect } from 'react';
import { useGetMeQuery } from '../redux/apis/auth.api';
import { useAppDispatch } from '../redux/hooks';
import { setUserData } from '../redux/slices/authSlice';

export const useGetMe = (skip?: boolean) => {
  const dispatch = useAppDispatch();
  const { data, error, isLoading, refetch } = useGetMeQuery(undefined, {
    skip: skip !== undefined ? skip : false,
  });

  useEffect(() => {
    if (data?.r?.data) {
      dispatch(setUserData(data.r.data));
    }
  }, [data, dispatch]);

  return {
    userData: data?.r?.data,
    error,
    isLoading,
    refetch,
  };
}; 
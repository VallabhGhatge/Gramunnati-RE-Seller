import { fetchBaseQuery, BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import { storage } from '../../hooks/useMMKVStorage';
import { triggerLogout } from '../../context/AuthContext';

// Create the base query for auth endpoints
const authBaseQuery = fetchBaseQuery({
  baseUrl: 'http://ec2-43-204-130-196.ap-south-1.compute.amazonaws.com:3000',
  prepareHeaders: (headers) => {
    const token = storage.getString('accessToken');
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

// Create the base query for seller endpoints
const sellerBaseQuery = fetchBaseQuery({
  baseUrl: 'http://ec2-43-204-130-196.ap-south-1.compute.amazonaws.com:3000/seller',
  prepareHeaders: (headers) => {
    const token = storage.getString('accessToken');
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

// Custom base query that handles 401 errors by logging out
export const baseQueryWithLogout: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  // Determine which base query to use based on the URL
  const url = typeof args === 'string' ? args : args.url;
  const isAuthEndpoint = url?.startsWith('/auth/') || url?.includes('/auth/');
  
  const baseQuery = isAuthEndpoint ? authBaseQuery : sellerBaseQuery;
  
  const result = await baseQuery(args, api, extraOptions);

  // If we get a 401 Unauthorized error, logout the user
  if (result.error && result.error.status === 401) {
    console.log('🔄 Token expired, logging out user...');
    triggerLogout();
  }

  return result;
};

import { fetchBaseQuery, BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import { storage } from '../../hooks/useMMKVStorage';
import { triggerLogout } from '../../context/AuthContext';

// Create the base query for auth endpoints
const authBaseQuery = fetchBaseQuery({
  baseUrl: 'https://bedev-gramunnati.4mindia.com', // Using IP instead of domain for emulator compatibility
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
  baseUrl: 'https://bedev-gramunnati.4mindia.com/seller', // Using IP instead of domain for emulator compatibility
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
  
  // Log the full URL and request details
  const baseUrl = isAuthEndpoint 
    ? 'https://bedev-gramunnati.4mindia.com'
    : 'https://bedev-gramunnati.4mindia.com/seller';
  
  const fullUrl = `${baseUrl}${url}`;
  const method = typeof args === 'string' ? 'GET' : args.method || 'GET';
  
  console.log('🌐 API Request:', {
    method,
    url: fullUrl,
    endpoint: url,
    isAuthEndpoint,
    timestamp: new Date().toISOString()
  });
  
  // Log request body if present
  if (typeof args !== 'string' && args.body) {
    console.log('📤 Request Body:', JSON.stringify(args.body, null, 2));
  }
  
  const result = await baseQuery(args, api, extraOptions);
  
  // Log response
  if (result.data) {
    console.log('📥 Response Success:', JSON.stringify(result.data, null, 2));
  } else if (result.error) {
    console.log('❌ Response Error:', JSON.stringify(result.error, null, 2));
  }

  // If we get a 401 Unauthorized error, logout the user
  if (result.error && result.error.status === 401) {
    console.log('🔄 Token expired, logging out user...');
    triggerLogout();
  }

  return result;
};

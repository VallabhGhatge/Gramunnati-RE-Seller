import { createApi } from '@reduxjs/toolkit/query/react';
import { storage } from '../../hooks/useMMKVStorage';
import { getDeviceId, getTrackingId } from '../../utils/device';
import { baseQueryWithLogout } from './baseQuery';

// Common interfaces
interface BaseResponse {
  md: {
    trackingId: string;
  };
  s: {
    s: boolean;
    m: string;
    c: number;
  };
}

// Request interfaces
interface SendOtpRequest {
  phone: string;
}

interface VerifyOtpRequest {
  phone: string;
  otp: string;
}

// Response interfaces
interface SendOtpResponse extends BaseResponse {
  r: {
    data: {
      message: string;
    };
  };
}

interface VerifyOtpResponse extends BaseResponse {
  r: {
    data: {
      message: string;
      access_token: string;
    };
  };
}

interface GetMeResponse extends BaseResponse {
  r: {
    data: {
      sellerId: number;
      basicDetails: {
        firstName: string;
        lastName: string;
        email: string;
        phone: string;
        language: string;
      };
      shopDetails: {
        sellerType: string;
        currentStep: number;
        status: string;
        remarks: string;
        address: {
          recipientName: string;
          addressLine1: string;
          addressLine2?: string;
          city: string;
          district: string;
          state: string;
          country: string;
          postalCode: string;
          village: string;
          phone: string;
        };
      };
      bankDetails: {
        holderName: string;
        accountNo: string;
        ifsc: string;
        bankName: string;
        cancelledCheque: {
          id: number;
          type: string;
          name: string | null;
          url: string;
          uploadedBy: number;
          createdAt: string;
        };
      };
      shopTimings: Array<{
        day: string;
        opensAt: string;
        closesAt: string;
      }>;
    };
  };
}

// Helper function to generate tracking ID
const generateTrackingId = () => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

const getBaseRequest = () => ({
  md: {
    trackingId: getTrackingId(),
  },
});

// Helper function to create common payload
const createCommonPayload = (data: any) => ({
  md: {
    trackingId: generateTrackingId()
  },
  r: data
});

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: baseQueryWithLogout,
  endpoints: (builder) => ({
    sendOtp: builder.mutation<SendOtpResponse, string>({
      query: (phone) => {
        const request = {
          ...getBaseRequest(),
          r: {
            phone,
          },
        };
        return {
          url: '/auth/send-otp',
          method: 'POST',
          body: request,
        };
      },
      async onQueryStarted(phone, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Send OTP Success - OTP sent to:', phone);
        } catch (error) {
          console.error('❌ Send OTP Failed for:', phone);
        }
      },
    }),
    verifyOtp: builder.mutation<VerifyOtpResponse, { phone: string; otp: string }>({
      queryFn: async ({ phone, otp }, api, extraOptions, baseQuery) => {
        try {
          const deviceId = await getDeviceId();
          const selectedLanguage = storage.getString('APP_LANGUAGE') || 'en';
          
          const request = {
            ...getBaseRequest(),
            r: {
              phone,
              otp,
              role: 'seller',
              selected_language: selectedLanguage,
              deviceId,
            },
          };
          // Request logging is handled by baseQuery
          
          const result = await baseQuery({
            url: '/auth/verify-otp',
            method: 'POST',
            body: request,
          });

          if (result.error) {
            return { error: result.error };
          }

          return { data: result.data as VerifyOtpResponse };
        } catch (error) {
          return { error: { status: 'CUSTOM_ERROR', error: 'Failed to get device ID' } };
        }
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data.r.data.access_token) {
            storage.set('accessToken', data.r.data.access_token);
            console.log('🔐 Access token stored successfully');
          }
        } catch (error) {
          console.error('❌ Verify OTP Failed');
        }
      },
    }),
    getMe: builder.query<GetMeResponse, void>({
      query: () => {
        return {
          url: '/me',
          method: 'GET',
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Get Me Success - User data retrieved');
        } catch (error) {
          console.error('❌ Get Me Failed');
        }
      },
    }),

    updateBasicDetails: builder.mutation<BaseResponse, { firstName: string; lastName: string; email: string; sellerType?: string; language?: string }>({
      query: (data) => {
        const request = createCommonPayload(data);
        return {
          url: '/profile',
          method: 'POST',
          body: request,
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Update Basic Details Success');
        } catch (error) {
          console.error('❌ Update Basic Details Failed');
        }
      },
    }),
  }),
});

// Test endpoint to check connectivity
export const testConnectivity = async () => {
  try {
    console.log('🔍 Testing connectivity to server...');
    const response = await fetch('https://bedev-gramunnati.4mindia.com/auth/send-otp', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'accept': '*/*'
      },
      body: JSON.stringify({
        md: {
          trackingId: "test-connectivity"
        },
        r: {
          phone: "+919075879192"
        }
      })
    });
    console.log('✅ Direct fetch test - Status:', response.status);
    return response;
  } catch (error) {
    console.log('❌ Direct fetch test failed:', error);
    return null;
  }
};

export const { useSendOtpMutation, useVerifyOtpMutation, useGetMeQuery, useUpdateBasicDetailsMutation } = authApi; 
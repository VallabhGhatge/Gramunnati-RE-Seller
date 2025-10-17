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
        console.log('🔵 Send OTP Request:', JSON.stringify(request, null, 2));
        return {
          url: '/auth/send-otp',
          method: 'POST',
          body: request,
        };
      },
      async onQueryStarted(phone, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Send OTP Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Send OTP Error:', error);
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
          console.log('🔵 Verify OTP Request:', JSON.stringify(request, null, 2));
          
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
          console.log('✅ Verify OTP Response:', JSON.stringify(data, null, 2));
          if (data.r.data.access_token) {
            storage.set('accessToken', data.r.data.access_token);
            console.log('🔐 Access token stored successfully');
          }
        } catch (error) {
          console.error('❌ Verify OTP Error:', error);
        }
      },
    }),
    getMe: builder.query<GetMeResponse, void>({
      query: () => {
        const token = storage.getString('accessToken');
        console.log('🔵 Get Me Request - Token:', token);
        return {
          url: '/me',
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'accept': '*/*',
          },
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Get Me Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Get Me Error:', error);
        }
      },
    }),

    updateBasicDetails: builder.mutation<BaseResponse, { firstName: string; lastName: string; email: string; sellerType?: string }>({
      query: (data) => {
        const request = createCommonPayload(data);
        console.log('🔵 Update Basic Details Request:', JSON.stringify(request, null, 2));
        return {
          url: '/profile',
          method: 'POST',
          body: request,
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Update Basic Details Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Update Basic Details Error:', error);
        }
      },
    }),
  }),
});

export const { useSendOtpMutation, useVerifyOtpMutation, useGetMeQuery, useUpdateBasicDetailsMutation } = authApi; 
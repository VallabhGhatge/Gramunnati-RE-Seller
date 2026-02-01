import { createApi } from '@reduxjs/toolkit/query/react';
import { OnboardingStepResponse, ProfileRequest, CategoriesRequest, ShopAddressRequest, BankDetailsRequest, OperatingHoursRequest, ClinicDetailsRequest } from '../../types/onboarding';
import { getTrackingId } from '../../utils/device';
import { storage } from '../../hooks/useMMKVStorage';
import { baseQueryWithLogout } from './baseQuery';

// Helper function to get base request
const getBaseRequest = () => ({
  md: {
    trackingId: getTrackingId(),
  },
});

export const onboardingApi = createApi({
  reducerPath: 'onboardingApi',
  baseQuery: baseQueryWithLogout,
  tagTypes: ['OnboardingStep'],
  endpoints: (builder) => ({
    getCurrentStep: builder.query<OnboardingStepResponse, void>({
      query: () => {
        const request = getBaseRequest();
        console.log('🔵 Get Current Step Request:', JSON.stringify(request, null, 2));
        return {
          url: '/step',
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        };
      },
      providesTags: ['OnboardingStep'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Get Current Step Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Get Current Step Error:', error);
        }
      },
    }),

    saveProfile: builder.mutation<OnboardingStepResponse, Omit<ProfileRequest, 'md'>>({
      query: (data) => {
        const request = {
          ...getBaseRequest(),
          r: data.r,
        };
        console.log('🔵 Save Profile Request:', JSON.stringify(request, null, 2));
        return {
          url: '/profile',
          method: 'POST',
          body: request,
        };
      },
      invalidatesTags: ['OnboardingStep'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Save Profile Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Save Profile Error:', error);
        }
      },
    }),

    saveCategories: builder.mutation<OnboardingStepResponse, Omit<CategoriesRequest, 'md'>>({
      query: (data) => {
        const request = {
          ...getBaseRequest(),
          r: data.r,
        };
        console.log('🔵 Save Categories Request:', JSON.stringify(request, null, 2));
        return {
          url: '/onboarding/product/categories',
          method: 'POST',
          body: request,
        };
      },
      invalidatesTags: ['OnboardingStep'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Save Categories Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Save Categories Error:', error);
        }
      },
    }),

    uploadLicense: builder.mutation<OnboardingStepResponse, FormData>({
      query: (formData) => {
        console.log('🔵 Upload License Request');
        return {
          url: '/onboarding/product/license',
          method: 'POST',
          body: formData,
          // Don't set Content-Type header, it will be set automatically for FormData
        };
      },
      invalidatesTags: ['OnboardingStep'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Upload License Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Upload License Error:', error);
        }
      },
    }),

    saveBusinessDetails: builder.mutation<OnboardingStepResponse, FormData>({
      query: (formData) => {
        console.log('🔵 Save Business Details Request');
        return {
          url: '/onboarding/product/business-details',
          method: 'POST',
          body: formData,
        };
      },
      invalidatesTags: ['OnboardingStep'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Save Business Details Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Save Business Details Error:', error);
        }
      },
    }),

    saveShopAddress: builder.mutation<OnboardingStepResponse, FormData>({
      query: (formData) => {
        console.log('🔵 Save Shop Address Request (FormData)');
        return {
          url: '/onboarding/product/shop-address',
          method: 'POST',
          body: formData,
        };
      },
      invalidatesTags: ['OnboardingStep'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Save Shop Address Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Save Shop Address Error:', error);
        }
      },
    }),

    saveBankDetails: builder.mutation<OnboardingStepResponse, { formData: FormData, sellerType: string }>({
      query: ({ formData, sellerType }) => {
        const url = sellerType === 'SERVICE' 
          ? '/onboarding/service/bank-details' 
          : '/onboarding/product/bank-details';
        
        console.log('🔵 Save Bank Details Request');
        console.log('🔵 Using URL:', url);
        
        return {
          url,
          method: 'POST',
          body: formData,
        };
      },
      invalidatesTags: ['OnboardingStep'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Save Bank Details Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Save Bank Details Error:', error);
        }
      },
    }),

    saveOperatingHours: builder.mutation<OnboardingStepResponse, { data: Omit<OperatingHoursRequest, 'md'>, sellerType: string }>({
      query: ({ data, sellerType }) => {
        const request = {
          ...getBaseRequest(),
          r: data.r,
        };
        const url = sellerType === 'SERVICE' 
          ? '/onboarding/service/operating-hours' 
          : '/onboarding/product/operating-hours';
        
        console.log('🔵 Save Operating Hours Request:', JSON.stringify(request, null, 2));
        console.log('🔵 Using URL:', url);
        
        return {
          url,
          method: 'POST',
          body: request,
        };
      },
      invalidatesTags: ['OnboardingStep'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Save Operating Hours Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Save Operating Hours Error:', error);
        }
      },
    }),

    uploadServiceDocuments: builder.mutation<OnboardingStepResponse, FormData>({
      query: (formData) => {
        console.log('🔵 Upload Service Documents Request');
        return {
          url: '/onboarding/service/documents',
          method: 'POST',
          body: formData,
          // Don't set Content-Type header, it will be set automatically for FormData
        };
      },
      invalidatesTags: ['OnboardingStep'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Upload Service Documents Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Upload Service Documents Error:', error);
        }
      },
    }),

    uploadCertificate: builder.mutation<any, FormData>({
      query: (formData) => {
        console.log('🔵 Upload Certificate Request');
        return {
          url: 'https://bedev-gramunnati.4mindia.com/files/upload-certificate',
          method: 'POST',
          body: formData,
          // Don't set Content-Type header, it will be set automatically for FormData
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Upload Certificate Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Upload Certificate Error:', error);
        }
      },
    }),

    saveClinicDetails: builder.mutation<OnboardingStepResponse, Omit<ClinicDetailsRequest, 'md'>>({
      query: (data) => {
        const request = {
          ...getBaseRequest(),
          r: data.r,
        };
        console.log('🔵 Save Clinic Details Request:', JSON.stringify(request, null, 2));
        return {
          url: '/onboarding/service/clinic-details',
          method: 'POST',
          body: request,
        };
      },
      invalidatesTags: ['OnboardingStep'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Save Clinic Details Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Save Clinic Details Error:', error);
        }
      },
    }),

    checkPincodeServiceability: builder.query<{ r: { data: boolean }, s: { s: boolean, m: string, c: number } }, string>({
      query: (pincode) => {
        console.log('🔵 Check Pincode Serviceability Request:', pincode);
        return {
          url: `https://bedev-gramunnati.4mindia.com/pincodes/${pincode}/check`,
          method: 'GET',
          headers: {
            'accept': '*/*',
          },
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Check Pincode Serviceability Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Check Pincode Serviceability Error:', error);
        }
      },
    }),

    getPincodeDetails: builder.query<{ r: { data: { state: string, district: string, pincode: string } }, s: { s: boolean, m: string, c: number } }, string>({
      query: (pincode) => {
        console.log('🔵 Get Pincode Details Request:', pincode);
        return {
          url: `https://bedev-gramunnati.4mindia.com/pincodes/${pincode}/validate`,
          method: 'GET',
          headers: {
            'accept': '*/*',
          },
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Get Pincode Details Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Get Pincode Details Error:', error);
        }
      },
    }),

    getProductCategories: builder.query<{ r: { data: Array<{ id: number; name: string; createdAt: string; updatedAt: string; deletedAt: string | null }> }, s: { s: boolean, m: string, c: number } }, void>({
      query: () => {
        console.log('🔵 Get Product Categories Request');
        return {
          url: '/product-category/system/list',
          method: 'GET',
          headers: {
            'accept': '*/*',
          },
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Get Product Categories Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Get Product Categories Error:', error);
        }
      },
    }),

    getMyCategories: builder.query<any, void>({
      query: () => {
        console.log('🔵 Get My Categories Request');
        return {
          url: '/product-category/my/list',
          method: 'GET',
          headers: {
            'accept': '*/*',
          },
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Get My Categories Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Get My Categories Error:', error);
        }
      },
    }),
  }),
});

export const {
  useGetCurrentStepQuery,
  useSaveProfileMutation,
  useSaveCategoriesMutation,
  useUploadLicenseMutation,
  useSaveBusinessDetailsMutation,
  useSaveShopAddressMutation,
  useSaveBankDetailsMutation,
  useSaveOperatingHoursMutation,
  useUploadServiceDocumentsMutation,
  useUploadCertificateMutation,
  useSaveClinicDetailsMutation,
  useCheckPincodeServiceabilityQuery,
  useGetPincodeDetailsQuery,
  useGetProductCategoriesQuery,
  useGetMyCategoriesQuery,
} = onboardingApi; 
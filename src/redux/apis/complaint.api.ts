import { createApi } from '@reduxjs/toolkit/query/react';
import { getTrackingId } from '../../utils/device';
import { baseQueryWithLogout } from './baseQuery';
import { 
  ComplaintsListResponse, 
  CreateComplaintRequest, 
  CreateComplaintResponse 
} from '../../types/complaint.type';

// Helper function to get base request
const getBaseRequest = () => ({
  md: {
    trackingId: getTrackingId(),
  },
});

export const complaintApi = createApi({
  reducerPath: 'complaintApi',
  baseQuery: baseQueryWithLogout,
  tagTypes: ['Complaint'],
  endpoints: (builder) => ({
    getComplaints: builder.query<ComplaintsListResponse, void>({
      query: () => {
        console.log('🔵 Get Complaints Request: /seller/complaints');
        return {
          url: '/complaints',
          method: 'GET',
          headers: {
            'accept': '*/*',
          },
        };
      },
      providesTags: ['Complaint'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Get Complaints Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Get Complaints Error:', error);
        }
      },
    }),

    createComplaint: builder.mutation<CreateComplaintResponse, CreateComplaintRequest>({
      query: (data) => {
        // Create FormData for multipart/form-data
        const formData = new FormData();
        
        // Add text fields
        if (data.ticketId) {
          formData.append('ticketId', data.ticketId);
        } else {
          formData.append('ticketId', ''); // Empty string as per API example
        }
        
        formData.append('ticketCategory', data.ticketCategory);
        formData.append('orderId', data.orderId);
        formData.append('paymentId', data.paymentId);
        formData.append('description', data.description);
        
        if (data.complaintType) {
          formData.append('complaintType', data.complaintType);
        } else {
          formData.append('complaintType', ''); // Empty string as per API example
        }
        
        // Add files if present
        if (data.files && data.files.length > 0) {
          data.files.forEach((file, index) => {
            formData.append('files', file as any);
          });
        }
        
        console.log('🔵 Create Complaint Request (FormData):', {
          ticketId: data.ticketId || '',
          ticketCategory: data.ticketCategory,
          orderId: data.orderId,
          paymentId: data.paymentId,
          description: data.description,
          complaintType: data.complaintType || '',
          hasFiles: !!(data.files && data.files.length > 0),
          fileCount: data.files ? data.files.length : 0,
        });
        
        return {
          url: '/seller/complaints',
          method: 'PATCH',
          body: formData,
          headers: {
            'accept': '*/*',
          },
        };
      },
      invalidatesTags: ['Complaint'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Create Complaint Response:', JSON.stringify(data, null, 2));
        } catch (error: any) {
          console.error('❌ Create Complaint Error Details:');
          console.error('Error type:', typeof error);
          console.error('Error message:', error?.message);
          console.error('Error status:', error?.status);
          console.error('Error data:', error?.data);
          console.error('Error response:', error?.response);
          console.error('Full error object:', JSON.stringify(error, null, 2));
        }
      },
    }),
  }),
});

export const {
  useGetComplaintsQuery,
  useCreateComplaintMutation,
} = complaintApi;

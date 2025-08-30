import { createApi } from '@reduxjs/toolkit/query/react';
import { getTrackingId } from '../../utils/device';
import { storage } from '../../hooks/useMMKVStorage';
import { baseQueryWithLogout } from './baseQuery';

// Helper function to get base request
const getBaseRequest = () => ({
  md: {
    trackingId: getTrackingId(),
  },
});

// Types for product API responses
export interface ProductVariant {
  id: number;
  variantName: string;
  description: string;
  price: string;
  stock: number;
  tags: string[];
  status: string;
  isActive: boolean;
  productId: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateVariantRequest {
  variantName: string;
  description?: string;
  price: number;
  stock: number;
  tags: string[];
  files?: any[]; // For multipart form data - array of files
  variantId?: number; // Optional field for update operations
}

export interface CreateVariantResponse {
  md: any;
  r: {
    data: ProductVariant;
  };
  s: {
    s: boolean;
    m: string;
    c: number;
  };
}

export interface SubmitForReviewResponse {
  md: any;
  r: {
    data: Product;
  };
  s: {
    s: boolean;
    m: string;
    c: number;
  };
}

export interface ProductDescription {
  language: string;
  description: string;
}

export interface Product {
  id: number;
  productName: string;
  description: ProductDescription[];
  category: string;
  status: string;
  isActive: boolean;
  sellerId: number;
  deactivationInfo: any;
  rejectionInfo: any;
  productMasterId: any;
  uploadedAt: string;
  uploadedBy: string;
  createdAt: string;
  updatedAt: string;
  variants: ProductVariant[];
  productFiles: any[];
}

export interface ProductSearchResponse {
  md: any;
  r: {
    data: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      data: Product[];
    };
  };
  s: {
    s: boolean;
    m: string;
    c: number;
  };
}

export interface ProductSearchParams {
  search?: string;
  limit?: number;
  page?: number;
  productStatus?: string[];
}

export interface CreateProductRequest {
  productName: string;
  category: string;
}

export interface CopyProductRequest {
  productName: string;
  category: string;
  copiedProductId: number;
}

export interface CopyVariantRequest {
  variantName: string;
  description?: string;
  price: number;
  stock: number;
  tags: string[];
  files?: any[];
  copiedProductId: number;
  copiedVariantId: number;
}

export interface SimpleCopyVariantRequest {
  price: number;
  stock: number;
  copiedProductId: number;
  copiedVariantId: number;
}

export interface CreateProductResponse {
  md: any;
  r: {
    data: {
      message: string;
      data: Product;
    };
  };
  s: {
    s: boolean;
    m: string;
    c: number;
  };
}

export const productApi = createApi({
  reducerPath: 'productApi',
  baseQuery: baseQueryWithLogout,
  tagTypes: ['Product'],
  endpoints: (builder) => ({
    searchProducts: builder.query<ProductSearchResponse, ProductSearchParams>({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params.search) searchParams.append('search', params.search);
        if (params.limit) searchParams.append('limit', params.limit.toString());
        if (params.page) searchParams.append('page', params.page.toString());
        if (params.productStatus && params.productStatus.length > 0) {
          // Check if 'ALL' is included - if so, don't send any status filter
          if (!params.productStatus.includes('ALL')) {
            // Join multiple statuses with comma
            searchParams.append('productStatus', params.productStatus.join(','));
          }
        }
        const url = `/product/paginated/all?${searchParams.toString()}`;
        
        console.log('🔵 Search Products Request:', url);
        return {
          url,
          method: 'GET',
          headers: {
            'accept': '*/*',
          },
        };
      },
      providesTags: ['Product'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Search Products Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Search Products Error:', error);
        }
      },
    }),

    getProducts: builder.query<ProductSearchResponse, ProductSearchParams>({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params.limit) searchParams.append('limit', params.limit.toString());
        if (params.page) searchParams.append('page', params.page.toString());
        if (params.productStatus && params.productStatus.length > 0) {
          // Check if 'ALL' is included - if so, don't send any status filter
          if (!params.productStatus.includes('ALL')) {
            // Join multiple statuses with comma
            searchParams.append('productStatus', params.productStatus.join(','));
          }
        }
        const url = `/product/paginated?${searchParams.toString()}`;
        
        console.log('🔵 Get Products Request:', url);
        return {
          url,
          method: 'GET',
          headers: {
            'accept': '*/*',
          },
        };
      },
      providesTags: ['Product'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Get Products Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Get Products Error:', error);
        }
      },
    }),

    getOtherSellerProducts: builder.query<ProductSearchResponse, ProductSearchParams>({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params.limit) searchParams.append('limit', params.limit.toString());
        if (params.page) searchParams.append('page', params.page.toString());
        if (params.productStatus && params.productStatus.length > 0) {
          // Check if 'ALL' is included - if so, don't send any status filter
          if (!params.productStatus.includes('ALL')) {
            // Join multiple statuses with comma
            searchParams.append('productStatus', params.productStatus.join(','));
          }
        }
        const url = `/product/paginated/others?${searchParams.toString()}`;
        
        console.log('🔵 Get Other Seller Products Request:', url);
        return {
          url,
          method: 'GET',
          headers: {
            'accept': '*/*',
          },
        };
      },
      providesTags: ['Product'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Get Other Seller Products Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Get Other Seller Products Error:', error);
        }
      },
    }),

    createVariant: builder.mutation<CreateVariantResponse, { productId: number; data: CreateVariantRequest }>({
      query: ({ productId, data }) => {
        // Create FormData for multipart/form-data
        const formData = new FormData();
        
        // Add text fields
        formData.append('variantName', data.variantName);
        if (data.description) {
          formData.append('description', data.description);
        }
        formData.append('price', data.price.toString());
        formData.append('stock', data.stock.toString());
        // Send tags as empty string if no tags, or as JSON string if tags exist
        formData.append('tags', data.tags.length > 0 ? JSON.stringify(data.tags) : '');
        
        // Add variantId if provided (for update operations)
        if (data.variantId) {
          formData.append('variantId', data.variantId.toString());
        }
        
        // Add files if present (backend expects 'files' field for multiple files)
        if (data.files && data.files.length > 0) {
          data.files.forEach((file, index) => {
            formData.append('files', file as any);
          });
        }
        
        console.log('🔵 Create Variant Request (FormData):', {
          variantName: data.variantName,
          description: data.description,
          price: data.price,
          stock: data.stock,
          tags: data.tags,
          hasFiles: !!(data.files && data.files.length > 0),
          fileCount: data.files ? data.files.length : 0,
          fileDetails: data.files ? data.files.map(file => ({
            name: file.name,
            type: file.type,
            uri: file.uri
          })) : null
        });
        
        // Log FormData contents for debugging
        console.log('🔵 FormData contents:');
        console.log('FormData object:', formData);
        console.log('FormData type:', typeof formData);
        
        return {
          url: `/product/${productId}/variant`,
          method: 'POST',
          body: formData,
          headers: {
            'accept': '*/*',
          },
        };
      },
      // invalidatesTags: ['Product'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Create Variant Response:', JSON.stringify(data, null, 2));
        } catch (error: any) {
          console.error('❌ Create Variant Error Details:');
          console.error('Error type:', typeof error);
          console.error('Error message:', error?.message);
          console.error('Error status:', error?.status);
          console.error('Error data:', error?.data);
          console.error('Error response:', error?.response);
          console.error('Full error object:', JSON.stringify(error, null, 2));
        }
      },
    }),

    submitForReview: builder.mutation<SubmitForReviewResponse, number>({
      query: (productId) => {
        console.log('🔵 Submit for Review Request:', `/product/${productId}/submit-for-review`);
        return {
          url: `/product/${productId}/submit-for-review`,
          method: 'PATCH',
          headers: {
            'accept': '*/*',
          },
        };
      },
      invalidatesTags: ['Product'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Submit for Review Response:', JSON.stringify(data, null, 2));
        } catch (error: any) {
          console.error('❌ Submit for Review Error Details:');
          console.error('Error type:', typeof error);
          console.error('Error message:', error?.message);
          console.error('Error status:', error?.status);
          console.error('Error data:', error?.data);
          console.error('Error response:', error?.response);
          console.error('Full error object:', JSON.stringify(error, null, 2));
        }
      },
    }),

    createProduct: builder.mutation<CreateProductResponse, CreateProductRequest>({
      query: (data) => {
        const requestBody = {
          md: getBaseRequest(),
          r: {
            productName: data.productName,
            category: data.category,
          },
        };
        
        console.log('🔵 Create Product Request:', JSON.stringify(requestBody, null, 2));
        
        return {
          url: '/product',
          method: 'POST',
          body: requestBody,
          headers: {
            'accept': '*/*',
            'Content-Type': 'application/json',
          },
        };
      },
      invalidatesTags: ['Product'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Create Product Response:', JSON.stringify(data, null, 2));
        } catch (error: any) {
          console.error('❌ Create Product Error Details:');
          console.error('Error type:', typeof error);
          console.error('Error message:', error?.message);
          console.error('Error status:', error?.status);
          console.error('Error data:', error?.data);
          console.error('Error response:', error?.response);
          console.error('Full error object:', JSON.stringify(error, null, 2));
        }
      },
    }),

    copyProduct: builder.mutation<CreateProductResponse, CopyProductRequest>({
      query: (data) => {
        const requestBody = {
          md: getBaseRequest(),
          r: {
            productName: data.productName,
            category: data.category,
            copiedProductId: data.copiedProductId,
          },
        };
        
        console.log('🔵 Copy Product Request:', JSON.stringify(requestBody, null, 2));
        
        return {
          url: '/product',
          method: 'POST',
          body: requestBody,
          headers: {
            'accept': '*/*',
            'Content-Type': 'application/json',
          },
        };
      },
      // invalidatesTags: ['Product'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Copy Product Response:', JSON.stringify(data, null, 2));
        } catch (error: any) {
          console.error('❌ Copy Product Error Details:');
          console.error('Error type:', typeof error);
          console.error('Error message:', error?.message);
          console.error('Error status:', error?.status);
          console.error('Error data:', error?.data);
          console.error('Error response:', error?.response);
          console.error('Full error object:', JSON.stringify(error, null, 2));
        }
      },
    }),

    copyVariant: builder.mutation<CreateVariantResponse, { productId: number; data: CopyVariantRequest }>({
      query: ({ productId, data }) => {
        // Create FormData for multipart/form-data
        const formData = new FormData();
        
        // Add text fields
        formData.append('variantName', data.variantName);
        if (data.description) {
          formData.append('description', data.description);
        }
        formData.append('price', data.price.toString());
        formData.append('stock', data.stock.toString());
        formData.append('tags', data.tags.length > 0 ? JSON.stringify(data.tags) : '');
        formData.append('copiedProductId', data.copiedProductId.toString());
        formData.append('copiedVariantId', data.copiedVariantId.toString());
        
        // For copy operations, we don't send files since they'll be copied from the original variant
        // The backend should handle copying the files based on copiedProductId and copiedVariantId
        
        console.log('🔵 Copy Variant Request (FormData):', {
          variantName: data.variantName,
          description: data.description,
          price: data.price,
          stock: data.stock,
          tags: data.tags,
          copiedProductId: data.copiedProductId,
          copiedVariantId: data.copiedVariantId,
          note: 'Files will be copied from original variant by backend'
        });
        
        // Log FormData contents for debugging
        console.log('🔵 FormData contents:');
        console.log('FormData object:', formData);
        console.log('FormData type:', typeof formData);
        
        return {
          url: `/product/${productId}/variant`,
          method: 'POST',
          body: formData,
          headers: {
            'accept': '*/*',
          },
          // Add timeout configuration
          timeout: 30000, // 30 seconds timeout
        };
      },
      // invalidatesTags: ['Product'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Copy Variant Response:', JSON.stringify(data, null, 2));
        } catch (error: any) {
          console.error('❌ Copy Variant Error Details:');
          console.error('Error type:', typeof error);
          console.error('Error message:', error?.message);
          console.error('Error status:', error?.status);
          console.error('Error data:', error?.data);
          console.error('Error response:', error?.response);
          console.error('Full error object:', JSON.stringify(error, null, 2));
          
          // Additional debugging for network errors
          if (error?.error?.status === 'FETCH_ERROR') {
            console.error('🔍 Network Error Details:');
            console.error('Error.error:', error.error);
            console.error('Error.error.error:', error.error?.error);
            console.error('Error.error.message:', error.error?.message);
          }
        }
      },
    }),
  }),
});

export const {
  useSearchProductsQuery,
  useGetProductsQuery,
  useGetOtherSellerProductsQuery,
  useCreateVariantMutation,
  useSubmitForReviewMutation,
  useCreateProductMutation,
  useCopyProductMutation,
  useCopyVariantMutation,
} = productApi; 




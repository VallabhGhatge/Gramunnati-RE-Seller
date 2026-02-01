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
  variantFiles?: Array<{
    id: number;
    url: string;
    variantId: number;
    uploadedAt: string;
  }>;
}

export interface CreateVariantRequest {
  variantName: string;
  description?: string;
  price: number;
  stock: number;
  tags: string[];
  files?: any[]; // For multipart form data - array of files
  variantId?: number; // Optional field for update operations
  isActive?: boolean; // Optional field to toggle active status during create/update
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
  productCode:string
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
  productCode: string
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

// Offer Management Types
export interface Offer {
  id: number;
  offerId: string;
  title: string | null;
  description: string | null;
  productId: number;
  variantId: number;
  sellerId: number;
  originalPrice: number;
  discountType: string | null;
  discountValue: number;
  offerPrice: number;
  maxUsageLimit: number;
  perUserLimit: number;
  usageCount: number;
  isActive: boolean;
  isEnabled: boolean;
  startAt: string;
  endAt: string;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
  product: {
    id: number;
    productName: string;
    category: string;
    status: string;
    isActive: boolean;
    sellerId: number;
    createdAt: string;
    updatedAt: string;
    uploadedAt: string;
    uploadedBy: string;
    productCode: string | null;
    deactivationInfo: any;
    rejectionInfo: any;
    productMasterId: number;
  };
  variant: {
    id: number;
    variantName: string;
    description: string;
    stock: number;
    tags: string[];
    productId: number;
    createdAt: string;
    updatedAt: string;
    isActive: boolean;
    status: string;
    price: number;
    isDeleted: boolean;
    variantFiles?:any
  };
}

export interface CreateOfferRequest {
  offerId?: number;
  productId: number;
  variantId: number;
  originalPrice: number;
  discountValue: number;
  offerPrice: number;
  dateRanges: Array<{
    startAt: string;
    endAt: string;
  }>;
  maxUsageLimit: number;
  isEnabled: boolean;
  isActive: boolean;
}

export interface OffersListResponse {
  md: any;
  r: {
    data: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      data: Offer[];
    };
  };
  s: {
    s: boolean;
    m: string;
    c: number;
  };
}

export interface OfferDetail {
  id: number;
  offerId: string;
  title: string | null;
  description: string | null;
  productId: number;
  variantId: number;
  sellerId: number;
  originalPrice: number;
  discountType: string | null;
  discountValue: number;
  offerPrice: number;
  maxUsageLimit: number;
  perUserLimit: number;
  usageCount: number;
  isActive: boolean;
  isEnabled: boolean;
  startAt: string;
  endAt: string;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
  dateRanges: Array<{
    id: number;
    offerId: number;
    startAt: string;
    endAt: string;
    isEnabled: boolean;
  }>;
  product: {
    id: number;
    productName: string;
    category: string;
    status: string;
    isActive: boolean;
    sellerId: number;
    createdAt: string;
    updatedAt: string;
    uploadedAt: string;
    uploadedBy: string;
    productCode: string | null;
    deactivationInfo: any;
    rejectionInfo: any;
    productMasterId: number;
    isDeleted: boolean;
    multilingualDetails: any[];
    productFiles: any[];
  };
  variant: {
    id: number;
    variantName: string;
    description: string;
    stock: number;
    tags: string[];
    productId: number;
    createdAt: string;
    updatedAt: string;
    isActive: boolean;
    status: string;
    price: number;
    isDeleted: boolean;
    variantFiles: Array<{
      id: number;
      url: string;
      variantId: number;
      uploadedAt: string;
    }>;
  };
  files: Array<{
    id: number;
    url: string;
  }>;
}

export interface OfferDetailResponse {
  md: any;
  r: {
    data: OfferDetail;
  };
  s: {
    s: boolean;
    m: string;
    c: number;
  };
}

export interface CreateOfferResponse {
  md: any;
  r: {
    data: Offer;
  };
  s: {
    s: boolean;
    m: string;
    c: number;
  };
}

// Combo Management Types
export interface ComboFile {
  id: number;
  comboId: number;
  url: string;
  uploadedAt: string;
}

export interface ComboItem {
  id: number;
  comboId: number;
  productId: number;
  variantId: number | null;
  product: Product;
  fileUrl: string;
  variant?: any;
}

export interface ComboValidity {
  id: number;
  comboId: number;
  startDate: string;
  endDate: string;
  isEnabled: boolean;
}

export interface Combo {
  id: number;
  comboName: string;
  description: string;
  sellerId: number;
  totalPrice: number;
  comboPrice: number;
  comboPercent: number;
  offerPrice: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
  comboFiles: ComboFile[];
  comboItems: ComboItem[];
  comboValidity: ComboValidity[];
}

export interface CombosListResponse {
  md: any;
  r: {
    data: {
      page: number;
      limit: number;
      total: number;
      data: Combo[];
    };
  };
  s: {
    s: boolean;
    m: string;
    c: number;
  };
}

export interface CreateComboRequest {
  comboId?: string;
  productIds: string;
  variantIds: string;
  offerPrice: number;
  validity: Array<{
    startDate: string;
    endDate: string;
    isEnabled: boolean;
  }>;
  files?: any[];
  comboPercent: number;
  comboName: string;
  comboPrice: number;
  description: string;
}

export interface CreateComboResponse {
  md: any;
  r: {
    data: Combo;
  };
  s: {
    s: boolean;
    m: string;
    c: number;
  };
}

export interface ComboDetailResponse {
  md: any;
  r: {
    data: Combo;
  };
  s: {
    s: boolean;
    m: string;
    c: number;
  };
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
        console.log("searchParams", params)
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
        const url = `/product/paginated?${searchParams.toString()}`;
        
        console.log('🔵 Get Products Request:', url);
        console.log('🔵 Search parameter:', params.search);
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
        const url = `/product/paginated/others?${searchParams.toString()}`;
        
        console.log('🔵 Get Other Seller Products Request:', url);
        console.log('🔵 Other Seller Search parameter:', params.search);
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
        
        // isActive (optional)
        if (typeof data.isActive === 'boolean') {
          formData.append('isActive', data.isActive.toString());
        }
        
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
          isActive: data.isActive,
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
            productCode: data.productCode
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

    deleteVariant: builder.mutation<{ md: any; r: any; s: { s: boolean; m: string; c: number } }, { productId: number; variantId: number }>({
      query: ({ productId, variantId }) => {
        console.log('🔵 Delete Variant Request:', `/product/${productId}/variant/${variantId}`);
        return {
          url: `/product/${productId}/variant/${variantId}`,
          method: 'DELETE',
          headers: {
            'accept': '*/*',
          },
        };
      },
      invalidatesTags: ['Product'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Delete Variant Response:', JSON.stringify(data, null, 2));
        } catch (error: any) {
          console.error('❌ Delete Variant Error Details:');
          console.error('Error type:', typeof error);
          console.error('Error message:', error?.message);
          console.error('Error status:', error?.status);
          console.error('Error data:', error?.data);
          console.error('Error response:', error?.response);
          console.error('Full error object:', JSON.stringify(error, null, 2));
        }
      },
    }),

    toggleVariantStatus: builder.mutation<CreateVariantResponse, { productId: number; variantId: number; isActive: boolean }>({
      query: ({ productId, variantId, isActive }) => {
        const formData = new FormData();
        formData.append('isActive', isActive.toString());
        formData.append('variantId', variantId.toString());
        
        console.log('🔵 Toggle Variant Status Request:', {
          url: `/product/${productId}/variant`,
          variantId,
          isActive,
        });
        
        return {
          url: `/product/${productId}/variant`,
          method: 'POST',
          body: formData,
          headers: {
            'accept': '*/*',
          },
        };
      },
      invalidatesTags: ['Product'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Toggle Variant Status Response:', JSON.stringify(data, null, 2));
        } catch (error: any) {
          console.error('❌ Toggle Variant Status Error Details:');
          console.error('Error type:', typeof error);
          console.error('Error message:', error?.message);
          console.error('Error status:', error?.status);
          console.error('Error data:', error?.data);
          console.error('Error response:', error?.response);
          console.error('Full error object:', JSON.stringify(error, null, 2));
        }
      },
    }),

    // Offer Management APIs
    getOffers: builder.query<OffersListResponse, { page?: number; limit?: number; search?: string; status?: string }>({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params.page) searchParams.append('page', params.page.toString());
        if (params.limit) searchParams.append('limit', params.limit.toString());
        if (params.search) searchParams.append('search', params.search);
        if (params.status) searchParams.append('isActive', params.status);
        
        const url = `/offer/paginated/offers?${searchParams.toString()}`;
        
        console.log('🔵 Get Offers Request:', url);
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
          console.log('✅ Get Offers Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Get Offers Error:', error);
        }
      },
    }),

    createOffer: builder.mutation<CreateOfferResponse, CreateOfferRequest>({
      query: (data) => {
        const request = {
          md: getBaseRequest(),
          r: data,
        };
        
        console.log('🔵 Create Offer Request:', JSON.stringify(request, null, 2));
        
        return {
          url: '/offer',
          method: 'POST',
          body: request,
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
          console.log('✅ Create Offer Response:', JSON.stringify(data, null, 2));
        } catch (error: any) {
          console.error('❌ Create Offer Error:', error);
        }
      },
    }),

    getOffer: builder.query<OfferDetailResponse, number>({
      query: (offerId) => {
        const url = `/offer/${offerId}`;
        
        console.log('🔵 Get Offer Request:', url);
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
          console.log('✅ Get Offer Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Get Offer Error:', error);
        }
      },
    }),

    toggleOfferStatus: builder.mutation<CreateOfferResponse, { offerId: number; isActive: boolean }>({
      query: ({ offerId, isActive }) => {
        const request = {
          md: getBaseRequest(),
          r: {
            isActive,
          },
        };
        
        console.log('🔵 Toggle Offer Status Request:', JSON.stringify(request, null, 2));
        
        return {
          url: `/offer/${offerId}/toggle-status`,
          method: 'PATCH',
          body: request,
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
          console.log('✅ Toggle Offer Status Response:', JSON.stringify(data, null, 2));
        } catch (error: any) {
          console.error('❌ Toggle Offer Status Error:', error);
        }
      },
    }),

    // Combo Management APIs
    getCombos: builder.query<CombosListResponse, { page?: number; limit?: number; status?: string }>({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params.page) searchParams.append('page', params.page.toString());
        if (params.limit) searchParams.append('limit', params.limit.toString());
        if (params.status) searchParams.append('status', params.status);
        
        const url = `/combo/paginated?${searchParams.toString()}`;
        
        console.log('🔵 Get Combos Request:', url);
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
          console.log('✅ Get Combos Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Get Combos Error:', error);
        }
      },
    }),

    getCombo: builder.query<ComboDetailResponse, number>({
      query: (comboId) => {
        const url = `/combo/${comboId}`;
        
        console.log('🔵 Get Combo Request:', url);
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
          console.log('✅ Get Combo Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Get Combo Error:', error);
        }
      },
    }),

    createCombo: builder.mutation<CreateComboResponse, CreateComboRequest>({
      query: (data) => {
        // Create FormData for multipart/form-data
        const formData = new FormData();
        
        // Add text fields
        if (data.comboId) formData.append('comboId', data.comboId);
        formData.append('productIds', data.productIds);
        formData.append('variantIds', data.variantIds);
        formData.append('offerPrice', data.offerPrice.toString());
        formData.append('validity', JSON.stringify(data.validity));
        formData.append('comboPercent', data.comboPercent.toString());
        formData.append('comboName', data.comboName);
        formData.append('comboPrice', data.comboPrice.toString());
        formData.append('description', data.description);
        
        // Add files if present
        if (data.files && data.files.length > 0) {
          data.files.forEach((file, index) => {
            formData.append('files', file as any);
          });
        }
        
        console.log('🔵 Create Combo Request (FormData):', {
          comboId: data.comboId,
          productIds: data.productIds,
          variantIds: data.variantIds,
          offerPrice: data.offerPrice,
          validity: data.validity,
          comboPercent: data.comboPercent,
          comboName: data.comboName,
          comboPrice: data.comboPrice,
          description: data.description,
          hasFiles: !!(data.files && data.files.length > 0),
          fileCount: data.files ? data.files.length : 0,
        });
        
        return {
          url: '/combo',
          method: 'POST',
          body: formData,
          headers: {
            'accept': '*/*',
          },
        };
      },
      invalidatesTags: ['Product'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Create Combo Response:', JSON.stringify(data, null, 2));
        } catch (error: any) {
          console.error('❌ Create Combo Error:', error);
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
  useDeleteVariantMutation,
  useToggleVariantStatusMutation,
  useGetOffersQuery,
  useGetOfferQuery,
  useCreateOfferMutation,
  useToggleOfferStatusMutation,
  useGetCombosQuery,
  useGetComboQuery,
  useCreateComboMutation,
} = productApi; 




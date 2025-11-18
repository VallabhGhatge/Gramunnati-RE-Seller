import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithLogout } from './baseQuery';

// Revenue Graph Types
export type RevenueFilter = 
  | 'TODAY' 
  | 'YESTERDAY' 
  | 'CURRENT_WEEK' 
  | 'LAST_WEEK' 
  | 'CURRENT_MONTH' 
  | 'LAST_MONTH' 
  | 'CURRENT_YEAR' 
  | 'LAST_YEAR';

export interface RevenueGraphMeta {
  currency: string;
  filter: RevenueFilter;
  startDate: string;
  endDate: string;
}

export interface RevenueGraphData {
  xAxis: string[];
  yAxis: number[];
  totalRevenue: number;
  meta: RevenueGraphMeta;
}

export interface RevenueGraphResponse {
  md: any;
  r: {
    data: RevenueGraphData;
  };
  s: {
    s: boolean;
    m: string;
    c: number;
  };
}

export interface RevenueGraphParams {
  filter?: RevenueFilter;
}

export const sellerApi = createApi({
  reducerPath: 'sellerApi',
  baseQuery: baseQueryWithLogout,
  tagTypes: ['Revenue'],
  endpoints: (builder) => ({
    getRevenueGraph: builder.query<RevenueGraphResponse, RevenueGraphParams>({
      query: (params) => {
        const filter = params.filter || 'CURRENT_MONTH';
        const url = `/revenue-graph?filter=${filter}`;
        
        console.log('🔵 Get Revenue Graph Request:', url);
        return {
          url,
          method: 'GET',
          headers: {
            'accept': '*/*',
          },
        };
      },
      providesTags: ['Revenue'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Get Revenue Graph Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Get Revenue Graph Error:', error);
        }
      },
    }),

    // Products count (active/inactive)
    getProductsCount: builder.query<
      { md: any; r: { data: { totalProducts: number } }; s: { s: boolean; m: string; c: number } },
      { filter?: RevenueFilter; isActive: boolean }
    >({
      query: ({ filter = 'CURRENT_MONTH', isActive }) => {
        const url = `/products/count?filter=${filter}&isActive=${isActive}`;
        console.log('🔵 Get Products Count Request:', url);
        return {
          url,
          method: 'GET',
          headers: {
            'accept': '*/*',
          },
        };
      },
    }),

    // Orders count
    getOrdersCount: builder.query<
      { md: any; r: { data: { totalOrders: number } }; s: { s: boolean; m: string; c: number } },
      { filter?: RevenueFilter }
    >({
      query: ({ filter = 'CURRENT_MONTH' }) => {
        const url = `/orders/count?filter=${filter}`;
        console.log('🔵 Get Orders Count Request:', url);
        return {
          url,
          method: 'GET',
          headers: {
            'accept': '*/*',
          },
        };
      },
    }),

    // Orders list
    getOrdersList: builder.query<
      { md: any; r: { data: { data: Array<{ orderId: string; deliveryStatus: string; orderDate: string; items: Array<{ name: string; image: string | null }> }>; meta: { total: number; page: number; limit: number; totalPages: number } } }; s: { s: boolean; m: string; c: number } },
      { page?: number; limit?: number; duration?: RevenueFilter; search?: string }
    >({
      query: ({ page = 1, limit = 10, duration = 'CURRENT_MONTH', search }) => {
        const sp = new URLSearchParams();
        sp.append('page', String(page));
        sp.append('limit', String(limit));
        sp.append('duration', duration);
        if (search) sp.append('search', search);
        const url = `/orders/list?${sp.toString()}`;
        console.log('🔵 Get Orders List Request:', url);
        return {
          url,
          method: 'GET',
          headers: { 'accept': '*/*' },
        };
      },
    }),

    // Order details
    getOrderById: builder.query<
      { md: any; r: { data: any }; s: { s: boolean; m: string; c: number } },
      { orderId: string }
    >({
      query: ({ orderId }) => {
        const url = `/orders/${orderId}`;
        console.log('🔵 Get Order Details Request:', url);
        return {
          url,
          method: 'GET',
          headers: { 'accept': '*/*' },
        };
      },
    }),

    // Enquiries count
    getEnquiriesCount: builder.query<
      { md: any; r: { data: { totalEnquiries: number } }; s: { s: boolean; m: string; c: number } },
      { filter?: RevenueFilter }
    >({
      query: ({ filter = 'CURRENT_MONTH' }) => {
        const url = `/enquiries/count?filter=${filter}`;
        console.log('🔵 Get Enquiries Count Request:', url);
        return {
          url,
          method: 'GET',
          headers: {
            'accept': '*/*',
          },
        };
      },
    }),

    // Activate/Deactivate all products
    activateToggleAll: builder.mutation<
      { md: any; r: any; s: { s: boolean; m: string; c: number } },
      { isActive: boolean }
    >({
      query: ({ isActive }) => {
        const url = `/product/activate-toggle`;
        console.log('🔵 Activate Toggle All Request:', url, { isActive });
        return {
          url,
          method: 'POST',
          headers: {
            'accept': '*/*',
            'Content-Type': 'application/json',
          },
          body: {
            md: {
              trackingId: Date.now().toString(),
            },
            r: {
              isActive,
            },
          },
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Activate Toggle All Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Activate Toggle All Error:', error);
        }
      },
    }),
  }),
});

export const {
  useGetRevenueGraphQuery,
  useLazyGetRevenueGraphQuery,
  useGetProductsCountQuery,
  useGetOrdersCountQuery,
  useGetOrdersListQuery,
  useLazyGetOrdersListQuery,
  useGetOrderByIdQuery,
  useGetEnquiriesCountQuery,
  useActivateToggleAllMutation,
} = sellerApi;


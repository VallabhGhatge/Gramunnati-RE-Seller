export interface RevenueData {
  month: string;
  value: number;
  isCurrent?: boolean;
}

export interface StoreOverviewCard {
  id: string;
  title: string;
  value: string;
  actionText: string;
  filterText: string;
  icon: string;
  color: string;
}

export interface HomeScreenData {
  totalRevenue: number;
  revenuePeriod: string;
  revenueData: RevenueData[];
  storeOverview: StoreOverviewCard[];
}

export const mockHomeData: HomeScreenData = {
  totalRevenue: 230000,
  revenuePeriod: 'This Year',
  revenueData: [
    { month: 'Jan', value: 18000 },
    { month: 'Feb', value: 22000 },
    { month: 'Mar', value: 19000 },
    { month: 'Apr', value: 25000 },
    { month: 'May', value: 28000 },
    { month: 'Jun', value: 32000 },
    { month: 'Jul', value: 29000 },
    { month: 'Aug', value: 35000 },
    { month: 'Sep', value: 31000 },
    { month: 'Oct', value: 23000, isCurrent: true },
    { month: 'Nov', value: 27000 },
    { month: 'Dec', value: 30000 },
  ],
  storeOverview: [
    {
      id: 'active-products',
      title: 'Total Active Products',
      value: '5,456',
      actionText: 'View All Products',
      filterText: 'All Products',
      icon: '✓',
      color: '#22C55E',
    },
    {
      id: 'inactive-products',
      title: 'Total Inactive Products',
      value: '134',
      actionText: 'Manage Products',
      filterText: 'This Year',
      icon: '✕',
      color: '#EF4444',
    },
    {
      id: 'total-orders',
      title: 'Total Orders',
      value: '563,780',
      actionText: 'View Order History',
      filterText: 'Yearly',
      icon: '📦',
      color: '#3B82F6',
    },
  ],
};

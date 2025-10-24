import React, { useState } from 'react';
import { View, ScrollView, SafeAreaView, ActivityIndicator, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import colors from '../theme/colors';
import { mockHomeData } from '../data/homeData';
import {
  RevenueHeader,
  StoreOverviewSection,
} from '../components/home';
import SimpleRevenueChart from '../components/home/SimpleRevenueChart';
import GradientBackground from '../components/home/GradientBackground';
import PeriodFilterModal from '../components/home/PeriodFilterModal';
import { useGetRevenueGraphQuery, RevenueFilter, useGetProductsCountQuery, useGetOrdersCountQuery } from '../redux/apis/seller.api';

const getFilterLabelMap = (t: any): Record<RevenueFilter, string> => ({
  TODAY: t('home.today'),
  YESTERDAY: t('home.yesterday'),
  CURRENT_WEEK: t('home.thisWeek'),
  LAST_WEEK: t('home.lastWeek'),
  CURRENT_MONTH: t('home.thisMonth'),
  LAST_MONTH: t('home.lastMonth'),
  CURRENT_YEAR: t('home.thisYear'),
  LAST_YEAR: t('home.lastYear'),
});

const HomeScreen = () => {
  const { t } = useTranslation();
  const filterLabelMap = getFilterLabelMap(t);
  
  const [selectedFilter, setSelectedFilter] = useState<RevenueFilter>('CURRENT_MONTH');
  const [activeFilter, setActiveFilter] = useState<RevenueFilter>('CURRENT_MONTH');
  const [inactiveFilter, setInactiveFilter] = useState<RevenueFilter>('CURRENT_MONTH');
  const [ordersFilter, setOrdersFilter] = useState<RevenueFilter>('CURRENT_MONTH');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showCardFilterModal, setShowCardFilterModal] = useState(false);
  const [filteringCard, setFilteringCard] = useState<'active-products' | 'inactive-products' | 'total-orders' | null>(null);

  // Fetch revenue data with RTK Query
  const { 
    data: revenueData, 
    isLoading, 
    isError, 
    error,
    refetch 
  } = useGetRevenueGraphQuery({ filter: selectedFilter });

  const { data: activeProductsData, isLoading: loadingActive } = useGetProductsCountQuery({ filter: activeFilter, isActive: true });
  const { data: inactiveProductsData, isLoading: loadingInactive } = useGetProductsCountQuery({ filter: inactiveFilter, isActive: false });
  const { data: ordersData, isLoading: loadingOrders } = useGetOrdersCountQuery({ filter: ordersFilter });

  const handlePeriodPress = () => {
    setShowFilterModal(true);
  };

  const handleSelectFilter = (filter: RevenueFilter) => {
    setSelectedFilter(filter);
  };

  const handleCardActionPress = (cardId: string) => {
    // TODO: Navigate to respective screens
    console.log('Card action pressed:', cardId);
  };

  const handleCardFilterPress = (cardId: string) => {
    setFilteringCard(cardId as any);
    setShowCardFilterModal(true);
  };

  const getCardSelectedFilter = (): RevenueFilter => {
    if (filteringCard === 'active-products') return activeFilter;
    if (filteringCard === 'inactive-products') return inactiveFilter;
    if (filteringCard === 'total-orders') return ordersFilter;
    return 'CURRENT_MONTH';
  };

  const handleSelectCardFilter = (filter: RevenueFilter) => {
    if (filteringCard === 'active-products') setActiveFilter(filter);
    else if (filteringCard === 'inactive-products') setInactiveFilter(filter);
    else if (filteringCard === 'total-orders') setOrdersFilter(filter);
  };

  // Extract data from API response
  const totalRevenue = revenueData?.r?.data?.totalRevenue ?? 0;
  const xAxis = revenueData?.r?.data?.xAxis ?? [];
  const yAxis = revenueData?.r?.data?.yAxis ?? [];
  const currentPeriod = filterLabelMap[selectedFilter];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.primary[600] }}>
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {/* Top Section - Revenue with Gradient Background */}
        <View style={{ position: 'relative', minHeight: 400 }}>
          <GradientBackground height={400} />
          <View style={{ position: 'relative', zIndex: 1, paddingTop: 40 }}>
            <RevenueHeader
              totalRevenue={totalRevenue}
              period={currentPeriod}
              onPeriodPress={handlePeriodPress}
            />
            
            {isError ? (
              <View style={{ 
                marginTop: 20, 
                paddingHorizontal: 20, 
                alignItems: 'center',
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                marginHorizontal: 20,
                borderRadius: 16,
                padding: 20,
              }}>
                <Text style={{ color: 'white', textAlign: 'center', marginBottom: 8 }}>
                  {t('home.failedToLoadRevenue')}
                </Text>
                <Text style={{ color: 'white', fontSize: 12, opacity: 0.8 }}>
                  {error && 'status' in error ? `Error: ${error.status}` : t('home.networkError')}
                </Text>
              </View>
            ) : (
              <SimpleRevenueChart
                xAxis={xAxis}
                yAxis={yAxis}
                loading={isLoading}
              />
            )}
          </View>
        </View>

        {/* Bottom Section - Store Overview */}
        <StoreOverviewSection
          data={[
            {
              id: 'active-products',
              title: t('home.totalActiveProducts'),
              value: loadingActive ? '—' : (activeProductsData?.r?.data?.totalProducts ?? 0).toLocaleString('en-IN'),
              actionText: t('home.viewAllProducts'),
              filterText: filterLabelMap[activeFilter],
              icon: '✓',
              color: '#22C55E',
            },
            {
              id: 'inactive-products',
              title: t('home.totalInactiveProducts'),
              value: loadingInactive ? '—' : (inactiveProductsData?.r?.data?.totalProducts ?? 0).toLocaleString('en-IN'),
              actionText: t('home.manageProducts'),
              filterText: filterLabelMap[inactiveFilter],
              icon: '✕',
              color: '#EF4444',
            },
            {
              id: 'total-orders',
              title: t('home.totalOrders'),
              value: loadingOrders ? '—' : (ordersData?.r?.data?.totalOrders ?? 0).toLocaleString('en-IN'),
              actionText: t('home.viewOrderHistory'),
              filterText: filterLabelMap[ordersFilter],
              icon: '📦',
              color: '#3B82F6',
            },
          ]}
          onCardActionPress={handleCardActionPress}
          onCardFilterPress={handleCardFilterPress}
        />
      </ScrollView>

      {/* Period Filter Modal */}
      <PeriodFilterModal
        visible={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        selectedFilter={selectedFilter}
        onSelectFilter={handleSelectFilter}
      />

      {/* Card Filter Modal */}
      <PeriodFilterModal
        visible={showCardFilterModal}
        onClose={() => setShowCardFilterModal(false)}
        selectedFilter={getCardSelectedFilter()}
        onSelectFilter={handleSelectCardFilter}
      />
    </SafeAreaView>
  );
};

export default HomeScreen; 
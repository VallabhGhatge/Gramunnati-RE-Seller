import React, { useState } from 'react';
import { View, ScrollView, SafeAreaView, ActivityIndicator, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useFocusEffect } from '@react-navigation/native';
import colors from '../theme/colors';
import { mockHomeData } from '../data/homeData';
import {
  RevenueHeader,
  StoreOverviewSection,
  ClinicOverviewSection,
} from '../components/home';
import SimpleRevenueChart from '../components/home/SimpleRevenueChart';
import GradientBackground from '../components/home/GradientBackground';
import PeriodFilterModal from '../components/home/PeriodFilterModal';
import { useGetRevenueGraphQuery, RevenueFilter, useGetProductsCountQuery, useGetOrdersCountQuery, useGetEnquiriesCountQuery } from '../redux/apis/seller.api';
import { useGetMe } from '../hooks/useGetMe';
import { NavigationService } from '../utils/NavigationService';
import { ProductStatusEnum } from '../enums/ProductStatus.enum';

const getFilterLabelMap = (t: any): Record<RevenueFilter, string> => ({
  TODAY: t('home.today'),
  YESTERDAY: t('home.yesterday'),
  CURRENT_WEEK: t('home.thisWeek'),
  LAST_WEEK: t('home.lastWeek'),
  CURRENT_MONTH: t('home.thisMonth'),
  LAST_MONTH: t('home.lastMonth'),
  CURRENT_YEAR: t('home.thisYear'),
  LAST_YEAR: t('home.lastYear'),
  CUSTOM_DATE: t('home.customDateRange'),
});

const HomeScreen = () => {
  const { t } = useTranslation();
  const filterLabelMap = getFilterLabelMap(t);
  const { userData } = useGetMe();
  const sellerType = userData?.shopDetails?.sellerType;
  const isServiceSeller = sellerType === 'SERVICE';
  
  const [selectedFilter, setSelectedFilter] = useState<RevenueFilter>('CURRENT_MONTH');
  const [activeFilter, setActiveFilter] = useState<RevenueFilter>('CURRENT_MONTH');
  const [inactiveFilter, setInactiveFilter] = useState<RevenueFilter>('CURRENT_MONTH');
  const [ordersFilter, setOrdersFilter] = useState<RevenueFilter>('CURRENT_MONTH');
  const [enquiriesFilter, setEnquiriesFilter] = useState<RevenueFilter>('CURRENT_MONTH');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showCardFilterModal, setShowCardFilterModal] = useState(false);
  const [filteringCard, setFilteringCard] = useState<'active-products' | 'inactive-products' | 'total-orders' | 'total-enquiries' | null>(null);
  
  // Custom date range state for revenue graph
  const [customStartDate, setCustomStartDate] = useState<Date | null>(null);
  const [customEndDate, setCustomEndDate] = useState<Date | null>(null);
  
  // Custom date range state for card filters
  const [activeProductsCustomStartDate, setActiveProductsCustomStartDate] = useState<Date | null>(null);
  const [activeProductsCustomEndDate, setActiveProductsCustomEndDate] = useState<Date | null>(null);
  const [inactiveProductsCustomStartDate, setInactiveProductsCustomStartDate] = useState<Date | null>(null);
  const [inactiveProductsCustomEndDate, setInactiveProductsCustomEndDate] = useState<Date | null>(null);
  const [ordersCustomStartDate, setOrdersCustomStartDate] = useState<Date | null>(null);
  const [ordersCustomEndDate, setOrdersCustomEndDate] = useState<Date | null>(null);

  // Format date to YYYY-MM-DD for API
  const formatDateForAPI = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Fetch revenue data with RTK Query
  const { 
    data: revenueData, 
    isLoading, 
    isError, 
    error,
    refetch 
  } = useGetRevenueGraphQuery({
    filter: selectedFilter,
    startDate: selectedFilter === 'CUSTOM_DATE' && customStartDate ? formatDateForAPI(customStartDate) : undefined,
    endDate: selectedFilter === 'CUSTOM_DATE' && customEndDate ? formatDateForAPI(customEndDate) : undefined,
  });

  const { data: activeProductsData, isLoading: loadingActive, refetch: refetchActiveProducts } = useGetProductsCountQuery(
    {
      filter: activeFilter,
      isActive: true,
      startDate: activeFilter === 'CUSTOM_DATE' && activeProductsCustomStartDate ? formatDateForAPI(activeProductsCustomStartDate) : undefined,
      endDate: activeFilter === 'CUSTOM_DATE' && activeProductsCustomEndDate ? formatDateForAPI(activeProductsCustomEndDate) : undefined,
    },
    { skip: isServiceSeller }
  );
  const { data: inactiveProductsData, isLoading: loadingInactive, refetch: refetchInactiveProducts } = useGetProductsCountQuery(
    {
      filter: inactiveFilter,
      isActive: false,
      startDate: inactiveFilter === 'CUSTOM_DATE' && inactiveProductsCustomStartDate ? formatDateForAPI(inactiveProductsCustomStartDate) : undefined,
      endDate: inactiveFilter === 'CUSTOM_DATE' && inactiveProductsCustomEndDate ? formatDateForAPI(inactiveProductsCustomEndDate) : undefined,
    },
    { skip: isServiceSeller }
  );
  const { data: ordersData, isLoading: loadingOrders } = useGetOrdersCountQuery(
    {
      filter: ordersFilter,
      startDate: ordersFilter === 'CUSTOM_DATE' && ordersCustomStartDate ? formatDateForAPI(ordersCustomStartDate) : undefined,
      endDate: ordersFilter === 'CUSTOM_DATE' && ordersCustomEndDate ? formatDateForAPI(ordersCustomEndDate) : undefined,
    },
    { skip: isServiceSeller }
  );
  const { data: enquiriesData, isLoading: loadingEnquiries } = useGetEnquiriesCountQuery(
    { filter: enquiriesFilter },
    { skip: !isServiceSeller }
  );

  const handlePeriodPress = () => {
    setShowFilterModal(true);
  };

  const handleSelectFilter = (filter: RevenueFilter) => {
    setSelectedFilter(filter);
  };

  const handleCustomDateSelect = (startDate: Date, endDate: Date) => {
    setCustomStartDate(startDate);
    setCustomEndDate(endDate);
    setSelectedFilter('CUSTOM_DATE');
  };

  // Get display label for custom date range
  const getCurrentPeriodLabel = (): string => {
    if (selectedFilter === 'CUSTOM_DATE' && customStartDate && customEndDate) {
      const formatDate = (date: Date) => {
        return date.toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        });
      };
      return `${formatDate(customStartDate)} - ${formatDate(customEndDate)}`;
    }
    return filterLabelMap[selectedFilter];
  };

  const handleCardActionPress = (cardId: string) => {
    if (cardId === 'total-enquiries') {
      NavigationService.navigate('MainTabs', { screen: 'Enquiries' });
    } else if (cardId === 'active-products') {
      NavigationService.navigate('MainTabs', { 
        screen: 'Products',
        params: { initialStatus: ProductStatusEnum.ACTIVE }
      });
    } else if (cardId === 'inactive-products') {
      NavigationService.navigate('MainTabs', { 
        screen: 'Products',
        params: { initialStatus: ProductStatusEnum.INACTIVE }
      });
    } else if (cardId === 'total-orders') {
      NavigationService.navigate('MainTabs', { screen: 'Orders' });
    } else {
      console.log('Card action pressed:', cardId);
    }
  };

  const handleCardFilterPress = (cardId: string) => {
    setFilteringCard(cardId as any);
    setShowCardFilterModal(true);
  };

  const getCardSelectedFilter = (): RevenueFilter => {
    if (filteringCard === 'active-products') return activeFilter;
    if (filteringCard === 'inactive-products') return inactiveFilter;
    if (filteringCard === 'total-orders') return ordersFilter;
    if (filteringCard === 'total-enquiries') return enquiriesFilter;
    return 'CURRENT_MONTH';
  };

  const handleSelectCardFilter = (filter: RevenueFilter) => {
    if (filteringCard === 'active-products') setActiveFilter(filter);
    else if (filteringCard === 'inactive-products') setInactiveFilter(filter);
    else if (filteringCard === 'total-orders') setOrdersFilter(filter);
    else if (filteringCard === 'total-enquiries') setEnquiriesFilter(filter);
  };

  const handleCardCustomDateSelect = (startDate: Date, endDate: Date) => {
    if (filteringCard === 'active-products') {
      setActiveProductsCustomStartDate(startDate);
      setActiveProductsCustomEndDate(endDate);
      setActiveFilter('CUSTOM_DATE');
    } else if (filteringCard === 'inactive-products') {
      setInactiveProductsCustomStartDate(startDate);
      setInactiveProductsCustomEndDate(endDate);
      setInactiveFilter('CUSTOM_DATE');
    } else if (filteringCard === 'total-orders') {
      setOrdersCustomStartDate(startDate);
      setOrdersCustomEndDate(endDate);
      setOrdersFilter('CUSTOM_DATE');
    }
  };

  // Get display label for card filter
  const getCardFilterLabel = (filter: RevenueFilter, cardId: string): string => {
    if (filter === 'CUSTOM_DATE') {
      const formatDate = (date: Date) => {
        return date.toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        });
      };
      
      let startDate: Date | null = null;
      let endDate: Date | null = null;
      
      if (cardId === 'active-products' && activeProductsCustomStartDate && activeProductsCustomEndDate) {
        startDate = activeProductsCustomStartDate;
        endDate = activeProductsCustomEndDate;
      } else if (cardId === 'inactive-products' && inactiveProductsCustomStartDate && inactiveProductsCustomEndDate) {
        startDate = inactiveProductsCustomStartDate;
        endDate = inactiveProductsCustomEndDate;
      } else if (cardId === 'total-orders' && ordersCustomStartDate && ordersCustomEndDate) {
        startDate = ordersCustomStartDate;
        endDate = ordersCustomEndDate;
      }
      
      if (startDate && endDate) {
        return `${formatDate(startDate)} - ${formatDate(endDate)}`;
      }
    }
    return filterLabelMap[filter];
  };

  // Refetch product counts when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      if (!isServiceSeller) {
        refetchActiveProducts();
        refetchInactiveProducts();
      }
    }, [isServiceSeller, refetchActiveProducts, refetchInactiveProducts])
  );

  // Extract data from API response
  const totalRevenue = revenueData?.r?.data?.totalRevenue ?? 0;
  const xAxis = revenueData?.r?.data?.xAxis ?? [];
  const yAxis = revenueData?.r?.data?.yAxis ?? [];
  const currentPeriod = getCurrentPeriodLabel();

  return (
    <SafeAreaView style={{ flex: 1 }}>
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

        {/* Bottom Section - Store Overview or Clinic Overview */}
        {isServiceSeller ? (
          <ClinicOverviewSection
            data={[
              {
                id: 'total-enquiries',
                title: t('home.totalEnquiries'),
                value: loadingEnquiries ? '—' : (enquiriesData?.r?.data?.totalEnquiries ?? 0).toLocaleString('en-IN'),
                actionText: t('home.viewAllEnquiries'),
                filterText: filterLabelMap[enquiriesFilter],
                icon: '📋',
                color: '#3B82F6',
              },
            ]}
            onCardActionPress={handleCardActionPress}
            onCardFilterPress={handleCardFilterPress}
          />
        ) : (
          <StoreOverviewSection
            data={[
              {
                id: 'active-products',
                title: t('home.totalActiveProducts'),
                value: loadingActive ? '—' : (activeProductsData?.r?.data?.totalProducts ?? 0).toLocaleString('en-IN'),
                actionText: t('home.viewAllProducts'),
                filterText: getCardFilterLabel(activeFilter, 'active-products'),
                icon: '✓',
                color: '#22C55E',
              },
              {
                id: 'inactive-products',
                title: t('home.totalInactiveProducts'),
                value: loadingInactive ? '—' : (inactiveProductsData?.r?.data?.totalProducts ?? 0).toLocaleString('en-IN'),
                actionText: t('home.manageProducts'),
                filterText: getCardFilterLabel(inactiveFilter, 'inactive-products'),
                icon: '✕',
                color: '#EF4444',
              },
              {
                id: 'total-orders',
                title: t('home.totalOrders'),
                value: loadingOrders ? '—' : (ordersData?.r?.data?.totalOrders ?? 0).toLocaleString('en-IN'),
                actionText: t('home.viewOrderHistory'),
                filterText: getCardFilterLabel(ordersFilter, 'total-orders'),
                icon: '📦',
                color: '#3B82F6',
              },
            ]}
            onCardActionPress={handleCardActionPress}
            onCardFilterPress={handleCardFilterPress}
          />
        )}
      </ScrollView>

      {/* Period Filter Modal */}
      <PeriodFilterModal
        visible={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        selectedFilter={selectedFilter}
        onSelectFilter={handleSelectFilter}
        onCustomDateSelect={handleCustomDateSelect}
      />

      {/* Card Filter Modal */}
      <PeriodFilterModal
        visible={showCardFilterModal}
        onClose={() => setShowCardFilterModal(false)}
        selectedFilter={getCardSelectedFilter()}
        onSelectFilter={handleSelectCardFilter}
        onCustomDateSelect={handleCardCustomDateSelect}
      />
    </SafeAreaView>
  );
};

export default HomeScreen; 
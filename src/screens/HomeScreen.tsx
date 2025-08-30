import React, { useState } from 'react';
import { View, ScrollView, StatusBar, SafeAreaView } from 'react-native';
import colors from '../theme/colors';
import { mockHomeData } from '../data/homeData';
import {
  PageIndicator,
  RevenueHeader,
  StoreOverviewSection,
} from '../components/home';
import SimpleRevenueChart from '../components/home/SimpleRevenueChart';
import GradientBackground from '../components/home/GradientBackground';

const HomeScreen = () => {
  const [currentPeriod, setCurrentPeriod] = useState(mockHomeData.revenuePeriod);
  const currentMonthData = mockHomeData.revenueData.find(item => item.isCurrent);

  const handlePeriodPress = () => {
    // TODO: Implement period selection modal
    console.log('Period selector pressed');
  };

  const handleCardActionPress = (cardId: string) => {
    // TODO: Navigate to respective screens
    console.log('Card action pressed:', cardId);
  };

  const handleCardFilterPress = (cardId: string) => {
    // TODO: Show filter options
    console.log('Card filter pressed:', cardId);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.primary[600] }}>
      {/* <StatusBar barStyle="light-content" backgroundColor={colors.primary[600]} /> */}
      
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {/* Top Section - Revenue with Gradient Background */}
        <View style={{ position: 'relative', height: 400 }}>
          <GradientBackground height={400} />
          <View style={{ position: 'relative', zIndex: 1, paddingTop: 40 }}>
            <RevenueHeader
              totalRevenue={mockHomeData.totalRevenue}
              period={currentPeriod}
              onPeriodPress={handlePeriodPress}
            />
            <SimpleRevenueChart
              data={mockHomeData.revenueData}
              currentValue={currentMonthData?.value}
            />
          </View>
        </View>

        {/* Bottom Section - Store Overview */}
        <StoreOverviewSection
          data={mockHomeData.storeOverview}
          onCardActionPress={handleCardActionPress}
          onCardFilterPress={handleCardFilterPress}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

export default HomeScreen; 
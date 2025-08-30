import React from 'react';
import { View, Text, Dimensions } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import colors from '../../theme/colors';
import { RevenueData } from '../../data/homeData';

interface RevenueChartProps {
  data: RevenueData[];
  currentValue?: number;
}

const RevenueChart: React.FC<RevenueChartProps> = ({ data, currentValue }) => {
  const screenWidth = Dimensions.get('window').width;
  const chartWidth = screenWidth - 40; // Account for padding

  const chartData = {
    labels: data.map(item => item.month),
    datasets: [
      {
        data: data.map(item => item.value),
        color: (opacity = 1) => `rgba(34, 197, 94, ${opacity})`, // Green color
        strokeWidth: 3,
      },
    ],
  };

  const chartConfig = {
    backgroundColor: 'transparent',
    backgroundGradientFrom: 'transparent',
    backgroundGradientTo: 'transparent',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '0',
    },
    propsForLabels: {
      fontSize: 10,
    },
  };

  return (
    <View style={{ marginTop: 20 }}>
      <LineChart
        data={chartData}
        width={chartWidth}
        height={180}
        chartConfig={chartConfig}
        bezier
        style={{
          marginVertical: 8,
          borderRadius: 16,
        }}
        withDots={false}
        withShadow={false}
        withInnerLines={false}
        withOuterLines={false}
        withVerticalLines={false}
        withHorizontalLines={false}
      />
      
      {/* Current month indicator */}
      {currentValue && (
        <View
          style={{
            position: 'absolute',
            right: 20,
            top: 60,
            backgroundColor: 'white',
            paddingHorizontal: 8,
            paddingVertical: 4,
            borderRadius: 8,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 3,
          }}
        >
          <Text style={{ color: colors.primary[600], fontSize: 12, fontWeight: '600' }}>
            ₹ {currentValue.toLocaleString()}
          </Text>
        </View>
      )}
    </View>
  );
};

export default RevenueChart;

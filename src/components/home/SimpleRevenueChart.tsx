import React from 'react';
import { View, Text, Dimensions } from 'react-native';
import colors from '../../theme/colors';
import { RevenueData } from '../../data/homeData';

interface SimpleRevenueChartProps {
  data: RevenueData[];
  currentValue?: number;
}

const SimpleRevenueChart: React.FC<SimpleRevenueChartProps> = ({ data, currentValue }) => {
  const screenWidth = Dimensions.get('window').width;
  const chartWidth = screenWidth - 40;
  const chartHeight = 180;
  const maxValue = Math.max(...data.map(item => item.value));
  const minValue = Math.min(...data.map(item => item.value));
  const valueRange = maxValue - minValue;

  const getYPosition = (value: number) => {
    return chartHeight - ((value - minValue) / valueRange) * chartHeight;
  };

  return (
    <View style={{ marginTop: 20, paddingHorizontal: 20 }}>
              <View
          style={{
            width: chartWidth,
            height: chartHeight,
            backgroundColor: 'rgba(255, 255, 255, 0.2)',
            borderRadius: 16,
            padding: 16,
            position: 'relative',
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.3)',
          }}
        >
        

        {/* Month labels */}
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginTop: 'auto',

          }}
        >
          {data.map((item, index) => (
            <Text
              key={index}
              style={{
                fontSize: 10,
                color: item.isCurrent ? 'white' : 'white',
                fontWeight: item.isCurrent ? 'bold' : 'normal',
              }}
            >
              {item.month}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
};

export default SimpleRevenueChart;

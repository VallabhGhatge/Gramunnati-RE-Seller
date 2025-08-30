import React from 'react';
import { View } from 'react-native';
import colors from '../../theme/colors';

interface PageIndicatorProps {
  currentPage: number;
  totalPages: number;
}

const PageIndicator: React.FC<PageIndicatorProps> = ({ currentPage, totalPages }) => {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 10,
      }}
    >
      {/* Square indicator for current page */}
              <View
          style={{
            width: 24,
            height: 24,
            backgroundColor: colors.primary[600],
            borderRadius: 4,
            marginRight: 8,
          }}
        />
        
        {/* Dot indicators for other pages */}
        {Array.from({ length: totalPages - 1 }, (_, index) => (
          <View
            key={index}
            style={{
              width: 8,
              height: 8,
              backgroundColor: colors.primary[600],
              borderRadius: 4,
              marginRight: 8,
            }}
          />
        ))}
    </View>
  );
};

export default PageIndicator;

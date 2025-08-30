import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import colors from '../../theme/colors';
import { StoreOverviewCard as StoreOverviewCardType } from '../../data/homeData';
import StoreOverviewCard from './StoreOverviewCard';
import Typography from '../ui/Typography';
import theme from '../../theme';

interface StoreOverviewSectionProps {
  data: StoreOverviewCardType[];
  onCardActionPress?: (cardId: string) => void;
  onCardFilterPress?: (cardId: string) => void;
}

const StoreOverviewSection: React.FC<StoreOverviewSectionProps> = ({
  data,
  onCardActionPress,
  onCardFilterPress,
}) => {
  return (
    <View style={{ flex: 1, backgroundColor: 'white', borderTopLeftRadius: 12, borderTopRightRadius: 12, bottom:12 }}>
      {/* Section Header */}
      <View style={{ paddingHorizontal: 20, paddingVertical: 24 }}>
        <Typography variant="textSm" style={styles.title}>{`Store Overview`}</Typography>
      </View>

      {/* Cards */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
      >
        {data.map((card) => (
          <StoreOverviewCard
            key={card.id}
            data={card}
            onActionPress={() => onCardActionPress?.(card.id)}
            onFilterPress={() => onCardFilterPress?.(card.id)}
          />
        ))}
      </ScrollView>
    </View>
  );
};

export default StoreOverviewSection;

const styles = StyleSheet.create({
  logoContainer: {
    marginBottom: 20,
  },
  title: {
    color: theme.colors.gray[900],
    fontWeight: 800
  },
  revenue: {
    color: 'white',
  }
})

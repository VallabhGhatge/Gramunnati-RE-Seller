import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import colors from '../../theme/colors';
import { StoreOverviewCard as StoreOverviewCardType } from '../../data/homeData';
import StoreOverviewCard from './StoreOverviewCard';
import Typography from '../ui/Typography';
import theme from '../../theme';

interface ClinicOverviewSectionProps {
  data: StoreOverviewCardType[];
  onCardActionPress?: (cardId: string) => void;
  onCardFilterPress?: (cardId: string) => void;
}

const ClinicOverviewSection: React.FC<ClinicOverviewSectionProps> = ({
  data,
  onCardActionPress,
  onCardFilterPress,
}) => {
  const { t } = useTranslation();
  return (
    <View style={{ flex: 1, backgroundColor: 'white', borderTopLeftRadius: 12, borderTopRightRadius: 12, bottom:12 }}>
      {/* Section Header */}
      <View style={{ paddingHorizontal: 20, paddingVertical: 24 }}>
        <Typography variant="textSm" fontFamily="plusJakarta" style={styles.title}>{t('home.clinicOverview')}</Typography>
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

export default ClinicOverviewSection;

const styles = StyleSheet.create({
  logoContainer: {
    marginBottom: 20,
  },
  title: {
    color: theme.colors.gray[900],
    fontWeight: 600
  },
  revenue: {
    color: 'white',
  }
})


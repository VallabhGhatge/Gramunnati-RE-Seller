import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import colors from '../../theme/colors';
import DownArrow from '../../assets/icons/DownArrow';
import DashLogo from '../../assets/icons/DashLogo';
import Typography from '../ui/Typography';
import theme from '../../theme';

interface RevenueHeaderProps {
  totalRevenue: number;
  period: string;
  onPeriodPress?: () => void;
}

const RevenueHeader: React.FC<RevenueHeaderProps> = ({
  totalRevenue,
  period,
  onPeriodPress,
}) => {
  const { t } = useTranslation();
  return (
    <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
      
       {/* DASH LOGO */}
      <View style={styles.logoContainer}>
        <DashLogo width={60} height={30} color={'#B2D534'} />
      </View>
      
      <View style={{display:'flex', flexDirection:'row', justifyContent:'space-between', alignItems:'center'}}>
       {/* Total Revenue */}
        <View style={{ }}>
          <Typography variant="textMd" fontFamily="plusJakarta" style={styles.title}>{t('home.totalRevenue')}</Typography>
          <Typography variant="displayMd" fontFamily="plusJakarta" style={styles.revenue}>{`₹ ${totalRevenue.toLocaleString()}`}</Typography>
        </View>

        {/* Period Selector */}
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', flex: 1, marginLeft: 16 }}>
          <TouchableOpacity
            onPress={onPeriodPress}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: theme.colors.primary[600],
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 20,
              maxWidth:120,
            }}
          >
            <Typography 
              variant="textXs" 
              style={[styles.title, {fontWeight:400, flex: 1}]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {period}
            </Typography>
            <DownArrow width={16} height={16} color={'white'} style={{ marginLeft: 4 }} />
          </TouchableOpacity>
        </View>
      </View>
      
    </View>
  );
};

export default RevenueHeader;

const styles = StyleSheet.create({
    logoContainer: {
      marginBottom: 20,
    },
    title: {
      color:'white',
      fontWeight:300
    },
    revenue:{
      color:'white',
      fontWeight:800
    }
})
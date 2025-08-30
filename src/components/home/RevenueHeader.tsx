import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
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
  return (
    <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
      
       {/* DASH LOGO */}
      <View style={styles.logoContainer}>
        <DashLogo width={60} height={30} color={'#B2D534'} />
      </View>
      
      <View style={{display:'flex', flexDirection:'row', justifyContent:'space-between', alignItems:'center'}}>
       {/* Total Revenue */}
        <View style={{ }}>
          <Typography variant="textSm" style={styles.title}>{`Total Revenue`}</Typography>
          <Typography variant="displayMd" style={styles.revenue}>{`₹ ${totalRevenue.toLocaleString()}`}</Typography>
        </View>

        {/* Period Selector */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <TouchableOpacity
            onPress={onPeriodPress}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: theme.colors.primary[600],
              paddingHorizontal: 16,
              paddingVertical: 4,
              borderRadius: 20,
            }}
          >
            <Typography variant="textSm" style={[styles.title, {fontWeight:400}]}>{`${period}`}</Typography>
            <DownArrow width={20} height={20} color={'white'} />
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
      color:'white'
    },
    revenue:{
      color:'white',
    }
})
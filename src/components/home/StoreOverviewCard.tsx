import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import colors from '../../theme/colors';
import { StoreOverviewCard as StoreOverviewCardType } from '../../data/homeData';
import DownArrow from '../../assets/icons/DownArrow';
import StoreOverviewCardIcon from '../../assets/icons/StoreOverviewCardIcon';
import Typography from '../ui/Typography';
import theme from '../../theme';

interface StoreOverviewCardProps {
  data: StoreOverviewCardType;
  onActionPress?: () => void;
  onFilterPress?: () => void;
}

const StoreOverviewCard: React.FC<StoreOverviewCardProps> = ({
  data,
  onActionPress,
  onFilterPress,
}) => {
  return (
    <View
      style={{
        backgroundColor: colors.gray[50],
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background Icon */}
      <View
        style={{
          position: 'absolute',
          right: 20,
          bottom: 10,
          width: 100,
          height: 90,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <StoreOverviewCardIcon 
          width={100} 
          height={80} 
          // color={data.color} 
        />
      </View>

      {/* Content */}
      <View style={{ flex: 1 }}>
        <View style={{flex:1, flexDirection:'column', justifyContent:'flex-start', alignItems:'flex-start', gap: 4 }}>
        <View  style={{flex:1, flexDirection: 'row', alignItems: 'flex-start', justifyContent:'space-between'}}>
          <View style={{flex:1, flexDirection: 'column', alignItems: 'flex-start', marginBottom: 12, gap: 4 }}>
            <Typography variant="textSm" style={styles.title}>{data.title}</Typography>
            <Typography variant="displaySm" style={styles.amount}>{data.value}</Typography>
          </View>
          <TouchableOpacity
            onPress={onFilterPress}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: theme.colors.gray[200],
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 18,
              borderWidth: 1,
              borderColor: colors.gray[200],
            }}
          > <Typography variant="textSm" style={[styles.title, {color:colors.gray[900]}]}>{data.filterText}</Typography>
            <DownArrow width={20} height={20} color={colors.gray[900]} />
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={onActionPress}>
          <Typography variant="textSm" style={styles.actionButton}>{data.actionText} →</Typography>
        </TouchableOpacity>
        </View>

        {/* Action and Filter */}
        {/* <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <TouchableOpacity onPress={onActionPress}>
            <Text
              style={{
                fontSize: 14,
                fontWeight: '600',
                color: colors.primary[600],
              }}
            >
              {data.actionText} →
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onFilterPress}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: 'white',
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: colors.gray[200],
            }}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: '500',
                color: colors.gray[700],
                marginRight: 4,
              }}
            >
              {data.filterText}
            </Text>
            <DownArrow width={12} height={12} color={colors.gray[600]} />
          </TouchableOpacity>
        </View> */}
      </View>
    </View>
  );
};

export default StoreOverviewCard;

const styles = StyleSheet.create({
    logoContainer: {
      marginBottom: 20,
    },
    title: {
      color:theme.colors.gray[500],
      fontWeight:600
    },
    amount:{
      color:theme.colors.gray[900],
      fontWeight:800
    },
    revenue:{
      color:'white',
    },
    actionButton:{
      color:theme.colors.primary[600],
      fontWeight:700
    }
})

import React, { useState, useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, TextInput, StyleSheet } from 'react-native';
import { useGetOrdersListQuery, RevenueFilter } from '../redux/apis/seller.api';
import PeriodFilterModal from '../components/home/PeriodFilterModal';
import theme from '../theme';
import OrderCard from '../components/ui/OrderCard';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NavigationService } from '../utils/NavigationService';
import BackIcon from '../assets/icons/BackIcon';
import Typography from '../components/ui/Typography';
import { Divider } from 'react-native-paper';
import { t } from 'i18next';
import SearchIcon from '../components/icons/SearchIcon';
import Input from '../components/ui/Input';
import DownArrow from '../assets/icons/DownArrow';

const statusBadge = (status: string) => {
  const map: Record<string, { label: string; color: string }> = {
    DELIVERED: { label: 'Delivered', color: '#22C55E' },
    DISPATCHED: { label: 'Dispatched', color: '#F59E0B' },
    ACCEPTED: { label: 'Accepted', color: '#7C3AED' },
    PLACED: { label: 'Placed', color: '#7A5AF8' },
  };
  const item = map[status] || { label: status, color: '#6B7280' };
  return item;
};

const OrdersScreen = () => {
  const navigation = useNavigation<any>();
  const [duration, setDuration] = useState<RevenueFilter>('CURRENT_MONTH');
  const [search, setSearch] = useState('');
  const [showFilter, setShowFilter] = useState(false);

  const { data, isLoading, refetch } = useGetOrdersListQuery({ page: 1, limit: 10, duration, search: search || undefined });

  const orders = useMemo(() => data?.r?.data?.data ?? [], [data]);

  const renderItem = ({ item }: any) => {
    const badge = statusBadge(item.deliveryStatus);
    const firstImage = item.items?.find((p: any) => !!p.image)?.image;
    return (
      <OrderCard
        image={firstImage}
        status={badge}
        title={`Order ID: #${item.orderId.replace(/^.*-(\\d+)$/, '$1')}`}
        subtitle={new Date(item.orderDate).toLocaleString()}
        onPress={() => navigation.navigate('OrderDetails', { orderId: item.orderId })}
      />
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.row1}>
        <TouchableOpacity onPress={() => NavigationService.navigate('MainTabs', { screen: 'Home' })}>
          <BackIcon />
        </TouchableOpacity>
        <Typography variant="displayXs" style={styles.label}>{t('Manage Orders')}</Typography>
      </View>
      <Divider />


      <View style={styles.contentContainer}>
        <Input
          value={search}
          onChangeText={setSearch}
          placeholder={t('products.searchForProducts')}
          style={styles.input}
          startIcon={<SearchIcon size={24} />}
        />

        {/* Filter chip */}
        <View style={{ marginTop: 12 }}>
          <TouchableOpacity style={styles.filterChip} onPress={() => setShowFilter(true)}>
            <Typography variant='textSm' style={styles.filterText}>{duration.replace('CURRENT_', 'This ').replace('LAST_', 'Last ').replace('_', ' ')}</Typography>
            <DownArrow width={18} height={18} color={'#FFFFFF'} />
            <View style={styles.redDot} />
          </TouchableOpacity>
        </View>

        <FlatList
          data={orders}
          keyExtractor={(item: any) => item.orderId}
          renderItem={renderItem}
          contentContainerStyle={styles.productsList}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          refreshing={isLoading}
          onRefresh={() => refetch()}
        />

        <PeriodFilterModal
          visible={showFilter}
          onClose={() => setShowFilter(false)}
          selectedFilter={duration}
          onSelectFilter={(f) => setDuration(f)}
        />
      </View>
    </SafeAreaView>
  );
};

export default OrdersScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF'
  },
  label: {
  },
  row1: {
    display: 'flex',
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    padding: 16
  },
  contentContainer: {
    flex: 1,
    padding: 16,
    position: 'relative',
  },
  input: {
    width: '100%',
  },
  filterChip: {
    backgroundColor: theme.colors.primary[700],
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    position: 'relative',
  },
  filterText: { color: 'white', fontWeight: '600' },
  productsList: {
    padding: 4,
    paddingBottom: 40,
  },
  redDot: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 10,
    height: 10,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
});
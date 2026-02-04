import React from 'react';
import { View, Text, Image, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useGetOrderByIdQuery, useUpdateOrderStatusMutation } from '../redux/apis/seller.api';
import theme from '../theme';
import { Divider } from 'react-native-paper';
import Typography from '../components/ui/Typography';
import BackIcon from '../assets/icons/BackIcon';
import { NavigationService } from '../utils/NavigationService';
import { SafeAreaView } from 'react-native-safe-area-context';
import { t } from 'i18next';
import Button from '../components/ui/Button';
import CheckIcon from '../assets/icons/CheckIcon';

const Row = ({ label, value }: { label: string; value: string }) => (
  <View style={{ marginBottom: 8 }}>
    <Text style={{ color: theme.colors.gray[500] }}>{label}</Text>
    <Text style={{ color: theme.colors.gray[900], fontWeight: '700' }}>{value}</Text>
  </View>
);

interface StatusHistoryItem {
  status: string;
  updatedAt: string | null;
  completed: boolean;
}

const OrderTimeline: React.FC<{ history: StatusHistoryItem[] }> = ({ history }) => {
  const getStatusLabel = (status: string) => {
    const statusMap: Record<string, string> = {
      PLACED: 'Order Placed',
      DISPATCHED: 'Dispatched',
      PICKED: 'Picked Up',
      DELIVERED: 'Delivered',
    };
    return statusMap[status] || status;
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <View style={timelineStyles.container}>
      {history.map((item, index) => {
        const isCompleted = item.completed;
        const isLast = index === history.length - 1;

        return (
          <View key={index} style={timelineStyles.timelineItem}>
            {/* Timeline line and dot */}
            <View style={timelineStyles.timelineLeft}>
              <View style={timelineStyles.dotContainer}>
                {isCompleted ? (
                  <View style={[timelineStyles.completedDot, { backgroundColor: theme.colors.primary[500] }]}>
                    <CheckIcon height={14} width={14} color="#FFFFFF" />
                  </View>
                ) : (
                  <View style={[timelineStyles.pendingDot, { borderColor: theme.colors.gray[300] }]} />
                )}
              </View>
              {!isLast && (
                <View
                  style={[
                    timelineStyles.timelineLine,
                    {
                      backgroundColor: isCompleted ? theme.colors.primary[500] : theme.colors.gray[300],
                    },
                  ]}
                />
              )}
            </View>

            {/* Timeline content */}
            <View style={timelineStyles.timelineContent}>
              <Typography
                variant="textSm"
                style={[
                  timelineStyles.statusLabel,
                  {
                    color: isCompleted ? theme.colors.gray[900] : theme.colors.gray[500],
                    fontWeight: isCompleted ? '700' : '400',
                  },
                ]}
              >
                {getStatusLabel(item.status)}
              </Typography>
              {isCompleted && item.updatedAt && (
                <Typography variant="textXs" style={[timelineStyles.statusDate, { color: theme.colors.gray[500] }]}>
                  {formatDate(item.updatedAt)}
                </Typography>
              )}
              {!isCompleted && (
                <Typography variant="textXs" style={[timelineStyles.statusDate, { color: theme.colors.gray[400] }]}>
                  Pending
                </Typography>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
};

const OrderDetailsScreen = () => {
  const route = useRoute<any>();
  const orderId = route.params?.orderId as string;
  const { data, isLoading } = useGetOrderByIdQuery({ orderId });
  const [updateOrderStatus, { isLoading: isUpdating }] = useUpdateOrderStatusMutation();
  const order = data?.r?.data;
  const orderStatus = order?.status?.current;

  const handleDispatch = async () => {
    try {
      await updateOrderStatus({
        orderId,
        status: 'DISPATCHED',
      }).unwrap();
      
      Alert.alert(t('Success'), t('Order dispatched successfully'), [
        {
          text: t('OK'),
          onPress: () => {
            NavigationService.navigate('MainTabs', { screen: 'Orders' });
          },
        },
      ]);
    } catch (error: any) {
      console.error('❌ Dispatch order error:', error);
      Alert.alert(
        t('Error'),
        error?.data?.s?.m || error?.message || t('Failed to dispatch order')
      );
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.row1}>
        <TouchableOpacity onPress={() => NavigationService.navigate('MainTabs', { screen: 'Home' })}>
          <BackIcon />
        </TouchableOpacity>
        <Typography variant="displayXs" style={styles.label}>{t('Order Details')}</Typography>
      </View>
      <Divider />

      {isLoading || !order ? (
        <Text>Loading...</Text>
      ) : (
        <>
          {/* <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={{ fontSize: 20, fontWeight: '800', color: theme.colors.gray[900] }}>{order.items?.[0]?.productName || 'Order'}</Text>
              <Text style={{ color: theme.colors.gray[600] }}>{`Order ID: ${order.orderId}`}</Text>
              <Text style={{ color: theme.colors.gray[600] }}>{new Date(order.orderDate).toLocaleString()}</Text>
              <Text style={{ marginTop: 8, fontSize: 18, fontWeight: '800', color: theme.colors.gray[900] }}>{`₹${(order.orderAmount || 0).toLocaleString('en-IN')}`}</Text>
            </View>
            {order.items?.[0]?.image ? (
              <Image source={{ uri: order.items[0].image }} style={{ width: 90, height: 90, borderRadius: 12 }} />
            ) : (
              <View style={{ width: 90, height: 90, borderRadius: 12, backgroundColor: theme.colors.gray[200] }} />
            )}
          </View> */}

          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 120 }}>
          <View style={styles.section}>
            <Typography variant="textSm" style={styles.sectionTitle}>Items</Typography>
            {order.items?.map((it: any, idx: number) => (
              <View key={idx} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                {it.image ? (
                  <Image source={{ uri: it.image }} style={{ width: 56, height: 70, borderRadius: 8, marginRight: 12 }} />
                ) : (
                  <View style={{ width: 56, height: 70, borderRadius: 8, backgroundColor: theme.colors.gray[200], marginRight: 12 }} />
                )}
                <View style={{ flex: 1, gap: 4 }}>
                  <Typography variant='textSm' style={{ fontWeight: '700', color: theme.colors.gray[900] }}>{it.variantName || it.productName}</Typography>
                  <Typography variant='textXs' numberOfLines={2} style={{ fontWeight: '400', color: theme.colors.gray[400] }}>{it.productDescription}</Typography>
                </View>
              </View>
            ))}
            <Divider />
            <View style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
              <Typography variant='textXl' style={{ color: theme.colors.gray[800] }}>{`₹${(order.orderAmount || 0).toLocaleString('en-IN')}`}</Typography>
              <Typography variant='textSm' style={{ fontWeight: 400, color: theme.colors.gray[500] }}>{`Order ID: ${order.orderId}`}</Typography>
              <Typography variant='textSm' style={{ fontWeight: 400, color: theme.colors.gray[500] }}>{new Date(order.orderDate).toLocaleString()}</Typography>
            </View>
            <Divider />

            <View style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
              <Typography variant='textMd' style={{ fontWeight: 700, marginBottom: 8 }}>Estimated Delivery</Typography>
              <Typography variant='textSm' style={{ fontWeight: 300, color: theme.colors.gray[900] }}>Delivery by {new Date(order.estimatedDelivery?.date).toDateString()}</Typography>
              <Typography variant='textSm' style={{ fontWeight: 400, color: theme.colors.gray[500] }}>{`${order.estimatedDelivery?.address?.line1 || ''} ${order.estimatedDelivery?.address?.city || ''} ${order.estimatedDelivery?.address?.state || ''} ${order.estimatedDelivery?.address?.postalCode || ''}`.trim()}</Typography>
            </View>
            <Divider />

            <View style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
              <Typography variant='textMd' style={{ fontWeight: 700, marginBottom: 8 }}>Pickup Address</Typography>
              <Typography variant='textSm' style={{ fontWeight: 400, color: theme.colors.gray[500] }}>
                {[
                  order.pickupAddress?.line1,
                  order.pickupAddress?.line2,
                  order.pickupAddress?.city,
                  order.pickupAddress?.state,
                  order.pickupAddress?.postalCode,
                  order.pickupAddress?.country
                ].filter(Boolean).join(', ')}
              </Typography>
            </View>
            <Divider />

            <View style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
              <Typography variant='textMd' style={{ fontWeight: 700, marginBottom: 16 }}>Order Status</Typography>
              <OrderTimeline history={order.status?.history || []} />
            </View>
          </View>
          </ScrollView>

        </>
      )}

      {/* Sticky bottom action bar */}
      {!isLoading && order && (
        <>
          {orderStatus === 'PLACED' ? (
            <View style={styles.footer}>
              <Button
                title={t('Dispatch')}
                variant="primary"
                style={styles.footerButtonSingle}
                onPress={handleDispatch}
                disabled={isUpdating}
                loading={isUpdating}
              />
            </View>
          ) : (
            <View style={styles.footer}>
              <View style={styles.footerRow}>
                <Button title={t('Generate Label')} variant="primary" style={styles.footerButton} onPress={() => {}} />
                <Button title={t('Print Invoice')} variant="outline" style={styles.footerButton} onPress={() => {}} />
              </View>
            </View>
          )}
        </>
      )}
    </SafeAreaView>
  );
};

export default OrderDetailsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF'
  },
  label: {
    fontWeight:800
  },
  row1: {
    display: 'flex',
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    padding: 16
  },
  section: { padding: 16, gap: 16 },
  sectionTitle: { fontWeight: '400', color: theme.colors.gray[900] },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 12,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[200],
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  footerButton: {
    flex: 1
  },
  footerButtonSingle: {
    width: '100%'
  },
});

const timelineStyles = StyleSheet.create({
  container: {
    paddingLeft: 4,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  timelineLeft: {
    width: 32,
    alignItems: 'center',
    marginRight: 16,
  },
  dotContainer: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  completedDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pendingDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    backgroundColor: '#FFFFFF',
  },
  timelineLine: {
    width: 2,
    flex: 1,
    marginTop: 4,
    minHeight: 40,
  },
  timelineContent: {
    flex: 1,
    paddingTop: 2,
  },
  statusLabel: {
    marginBottom: 4,
  },
  statusDate: {
    fontWeight: '400',
  },
});



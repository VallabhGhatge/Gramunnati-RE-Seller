import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, FlatList, RefreshControl, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Typography from '../components/ui/Typography';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import BackIcon from '../assets/icons/BackIcon';
import SearchIcon from '../components/icons/SearchIcon';
import AddIcon from '../components/icons/AddIcon';
import { useGetOffersQuery, useToggleOfferStatusMutation, Offer } from '../redux/apis/product.api';
import theme from '../theme';
import ProductCard from '../components/ui/ProductCard';

type OfferStatus = 'all' | 'active' | 'inactive';

const OfferManagementScreen = () => {
  const navigation = useNavigation();
  const [searchText, setSearchText] = useState('');
  const [debouncedSearchText, setDebouncedSearchText] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<OfferStatus>('all');
  const [currentPage, setCurrentPage] = useState(1);

  const [toggleOfferStatus, { isLoading: isTogglingStatus }] = useToggleOfferStatusMutation();

  // Debounce search text
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchText(searchText);
      setCurrentPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchText]);

  // Fetch offers
  const { data: offersData, isLoading, refetch } = useGetOffersQuery({
    page: currentPage,
    limit: 10,
    search: debouncedSearchText || undefined,
    status: selectedStatus === 'all' ? undefined : selectedStatus,
  });

  const handleBack = () => {
    navigation.goBack();
  };

  const handleCreateOffer = () => {
    navigation.navigate('CreateOffer' as never);
  };

  const handleStatusChange = (status: OfferStatus) => {
    setSelectedStatus(status);
    setCurrentPage(1);
  };

  const handleLoadMore = () => {
    if (offersData?.r?.data?.totalPages && offersData.r.data.totalPages > currentPage) {
      setCurrentPage(prev => prev + 1);
    }
  };

  const handleRefresh = () => {
    setCurrentPage(1);
    setSearchText('');
    setDebouncedSearchText('');
    refetch();
  };

  const handleToggleOfferStatus = async (offer: Offer) => {
    const newStatus = !offer.isEnabled;
    const actionText = newStatus ? 'Activate' : 'Deactivate';
    
    Alert.alert(
      `${actionText} Offer`,
      `Are you sure you want to ${actionText.toLowerCase()} this offer?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: actionText,
          onPress: async () => {
            try {
              await toggleOfferStatus({
                offerId: offer.id,
                isEnabled: newStatus,
              }).unwrap();
              
              Alert.alert('Success', `Offer ${actionText.toLowerCase()}d successfully`);
              refetch();
            } catch (error: any) {
              console.error('❌ Toggle offer status error:', error);
              Alert.alert(
                'Error',
                error?.data?.message || error?.message || `Failed to ${actionText.toLowerCase()} offer. Please try again.`
              );
            }
          },
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: '2-digit'
    });
  };

  const formatPrice = (price: number) => {
    return `${price.toLocaleString()}`;
  };

  const renderOfferCard = ({ item }: { item: Offer }) => {
    const isActive = item.isEnabled;
    const startDate = item.startAt;
    const endDate = item.endAt;

    return (
      // <View style={styles.offerCard}>
      //   <View style={styles.offerHeader}>
      //     <View style={styles.productImage}>
      //       {/* Product image placeholder */}
      //       <View style={styles.imagePlaceholder} />
      //     </View>
          
      //     <View style={styles.offerInfo}>
      //       <View style={styles.statusContainer}>
      //         <View style={[styles.statusDot, { backgroundColor: isActive ? '#10B981' : '#EF4444' }]} />
      //         <Typography variant="textSm" style={[styles.statusText, { color: isActive ? '#10B981' : '#EF4444' }]}>
      //           {isActive ? 'Active Offer' : 'Inactive Offer'}
      //         </Typography>
      //       </View>
            
      //       <Typography variant="textMd" style={styles.offerTitle}>
      //         {item.product?.productName || 'Unknown Product'} | {item.discountValue}% Discount
      //       </Typography>
            
      //       <Typography variant="textSm" style={styles.offerDuration}>
      //         {startDate && endDate ? `${formatDate(startDate)} - ${formatDate(endDate)}` : 'No date range'}
      //       </Typography>
            
      //       <View style={styles.priceContainer}>
      //         <Typography variant="textMd" style={styles.offerPrice}>
      //           {formatPrice(item.offerPrice)}
      //         </Typography>
      //         <Typography variant="textSm" style={styles.originalPrice}>
      //           {formatPrice(item.originalPrice)}
      //         </Typography>
      //       </View>
      //     </View>
          
      //     <TouchableOpacity
      //       style={[
      //         styles.actionButton,
      //         { backgroundColor: isActive ? '#EF4444' : '#10B981' }
      //       ]}
      //       onPress={() => handleToggleOfferStatus(item)}
      //       disabled={isTogglingStatus}
      //     >
      //       <Typography variant="textSm" style={styles.actionButtonText}>
      //         {isActive ? 'Deactivate' : 'Activate'}
      //       </Typography>
      //     </TouchableOpacity>
      //   </View>
      // </View>
      <ProductCard
        status={isActive ? 'Deactivate' : 'Activate'}
        title={`${item.product?.productName || 'Unknown Product'} | ${item.discountValue}% Discount`}
        subtitle={
          startDate && endDate
            ? `${formatDate(startDate)} - ${formatDate(endDate)}`
            : 'No date range'
        }
        image={item.variant.variantFiles[0].url}
        badge={{
          text: isActive ? 'Active Offer' : 'Inactive Offer',
          color: isActive ? '#10B981' : '#EF4444'
        }}
        originalPrice={item.originalPrice}
        price={formatPrice(item.offerPrice)}
        isActive={isActive}
        onToggleStatus={() => handleToggleOfferStatus(item)}
      />
    );
  };

  const renderStatusChips = () => (
    <View style={styles.chipsContainer}>
      <FlatList
        data={[
          { key: 'all' as OfferStatus, label: 'All' },
          { key: 'active' as OfferStatus, label: 'Active' },
          { key: 'inactive' as OfferStatus, label: 'Inactive' },
        ]}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsContent}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.chip,
              selectedStatus === item.key && styles.activeChip
            ]}
            onPress={() => handleStatusChange(item.key)}
            activeOpacity={0.7}
          >
            <Typography
              variant="textSm"
              style={[
                styles.chipText,
                selectedStatus === item.key && styles.activeChipText
              ]}
            >
              {item.label}
            </Typography>
          </TouchableOpacity>
        )}
        keyExtractor={(item) => item.key}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <BackIcon color={theme.colors.gray[800]} size={24} />
        </TouchableOpacity>
        <Typography variant="displayXs" style={styles.headerTitle}>
          Offer Management
        </Typography>
        <View style={styles.headerSpacer} />
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Input
          value={searchText}
          onChangeText={setSearchText}
          placeholder="Search by product name.."
          style={styles.searchInput}
          startIcon={<SearchIcon size={20} />}
        />
      </View>

      {/* Filter Chips */}
      {renderStatusChips()}

      {/* Offers List */}
      <FlatList
        data={offersData?.r?.data?.data || []}
        renderItem={renderOfferCard}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.offersList}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={handleRefresh}
            colors={[theme.colors.primary[600]]}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.1}
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.emptyContainer}>
              <Typography variant="textLg" style={styles.emptyText}>
                No offers found
              </Typography>
              <Typography variant="textMd" style={styles.emptySubtext}>
                {searchText ? 'Try adjusting your search' : 'Create your first offer to get started'}
              </Typography>
            </View>
          ) : null
        }
      />

      {/* Floating Action Button */}
      <Button
        title="Create New Offer"
        onPress={handleCreateOffer}
        style={styles.floatingButton}
        startIcon={<AddIcon size={20} />}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: 20,
    gap: 4,
    paddingTop: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[100],
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    color: theme.colors.gray[800],
    fontWeight: 'bold',
  },
  headerSpacer: {
    width: 32,
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  searchInput: {
    width: '100%',
  },
  chipsContainer: {
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  chipsContent: {
    paddingVertical: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: theme.colors.gray[100],
    marginRight: 12,
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
  },
  activeChip: {
    backgroundColor: '#183D1B',
    borderColor: '#183D1B',
  },
  chipText: {
    color: theme.colors.gray[700],
    fontWeight: '500',
  },
  activeChipText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  offersList: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  offerCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  offerHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  productImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
    backgroundColor: theme.colors.gray[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 6,
    backgroundColor: theme.colors.gray[200],
  },
  offerInfo: {
    flex: 1,
    marginRight: 12,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontWeight: '500',
  },
  offerTitle: {
    color: theme.colors.gray[800],
    fontWeight: '600',
    marginBottom: 4,
  },
  offerDuration: {
    color: theme.colors.gray[600],
    marginBottom: 8,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  offerPrice: {
    color: theme.colors.gray[800],
    fontWeight: '600',
    marginRight: 8,
  },
  originalPrice: {
    color: theme.colors.gray[500],
    textDecorationLine: 'line-through',
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    minWidth: 80,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: '500',
  },
  floatingButton: {
    position: 'absolute',
    bottom: 36,
    right: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    color: theme.colors.gray[700],
    marginBottom: 8,
  },
  emptySubtext: {
    color: theme.colors.gray[500],
    textAlign: 'center',
  },
});

export default OfferManagementScreen;

import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, FlatList, RefreshControl, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import Typography from '../components/ui/Typography';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import BackIcon from '../assets/icons/BackIcon';
import SearchIcon from '../components/icons/SearchIcon';
import AddIcon from '../components/icons/AddIcon';
import { useGetCombosQuery, Combo } from '../redux/apis/product.api';
import theme from '../theme';
import ProductCard from '../components/ui/ProductCard';

type ComboStatus = 'all' | 'active' | 'inactive';

const ComboManagementScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [searchText, setSearchText] = useState('');
  const [debouncedSearchText, setDebouncedSearchText] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<ComboStatus>('all');
  const [currentPage, setCurrentPage] = useState(1);

  // Debounce search text
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchText(searchText);
      setCurrentPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchText]);

  // Fetch combos
  const { data: combosData, isLoading, refetch } = useGetCombosQuery({
    page: currentPage,
    limit: 10,
    status: selectedStatus === 'all' ? undefined : selectedStatus,
  });

  const handleBack = () => {
    navigation.goBack();
  };

  const handleCreateCombo = () => {
    navigation.navigate('CreateCombo' as never);
  };

  const handleStatusChange = (status: ComboStatus) => {
    setSelectedStatus(status);
    setCurrentPage(1);
  };

  const handleLoadMore = () => {
    if (combosData?.r?.data?.total && combosData.r.data.total > currentPage * 10) {
      setCurrentPage(prev => prev + 1);
    }
  };

  const handleRefresh = () => {
    setCurrentPage(1);
    setSearchText('');
    setDebouncedSearchText('');
    refetch();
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

  const handleViewDetails = (comboId: number) => {
    (navigation as any).navigate('ComboDetail', { comboId });
  };

  const renderComboCard = ({ item }: { item: Combo }) => {
    const isActive = item.isActive;
    const startDate = item.comboValidity?.[0]?.startDate;
    const endDate = item.comboValidity?.[0]?.endDate;
    const totalOriginalPrice = item.totalPrice;
    const comboPrice = item.comboPrice;
    const discount = item.comboPercent;
    
    // Use combo files for image, fallback to first combo item's fileUrl if no combo files
    const comboImage = item.comboFiles?.[0]?.url || item.comboItems?.[0]?.fileUrl || '';

    // Expand combo items: if a product has multiple variants, show each variant as a separate product
    const expandedProducts = item.comboItems?.flatMap(comboItem => {
      const variants = comboItem.product?.variants || [];
      // If product has 2 or more variants, show each variant as separate product
      if (variants.length >= 2) {
        return variants.map(variant => ({
          name: `${comboItem.product.productName} (${variant.variantName})`,
          quantity: '1 Qty.'
        }));
      }
      // If product has 1 or no variants, show as single product
      return [{
        name: `${comboItem.product.productName}${variants[0]?.variantName ? ` (${variants[0].variantName})` : ''}`,
        quantity: '1 Qty.'
      }];
    }) || [];

    return (
      <ProductCard
        status="View Details"
        title={item.comboName}
        subtitle={
          startDate && endDate
            ? `${formatDate(startDate)} - ${formatDate(endDate)}`
            : t('profile.noDateRange') || 'No date range'
        }
        image={comboImage}
        badge={{
          text: isActive ? t('profile.activeCombo') : t('profile.inactiveCombo'),
          color: isActive ? '#10B981' : '#EF4444'
        }}
        originalPrice={totalOriginalPrice}
        price={formatPrice(comboPrice)}
        discount={`${discount}% OFF`}
        showProducts={true}
        products={expandedProducts}
        onPress={() => handleViewDetails(item.id)}
      />
    );
  };

  const renderStatusChips = () => (
    <View style={styles.chipsContainer}>
      <FlatList
        data={[
          { key: 'all' as ComboStatus, label: t('profile.all') },
          { key: 'active' as ComboStatus, label: t('profile.activeCombo') },
          { key: 'inactive' as ComboStatus, label: t('profile.inactiveCombo') },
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
        <Typography variant='displayXs' style={styles.headerTitle}>
          {t('profile.comboManagementTitle')}
        </Typography>
        <View style={styles.headerSpacer} />
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Input
          value={searchText}
          onChangeText={setSearchText}
          placeholder={t('profile.searchByProductName')}
          style={styles.searchInput}
          startIcon={<SearchIcon size={20} />}
        />
      </View>

      {/* Filter Chips */}
      {renderStatusChips()}

      {/* Combos List */}
      <FlatList
        data={combosData?.r?.data?.data || []}
        renderItem={renderComboCard}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.combosList}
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
                {t('profile.noCombosFound')}
              </Typography>
              <Typography variant="textMd" style={styles.emptySubtext}>
                {searchText ? t('profile.tryAdjustingYourSearch') : t('profile.createYourFirstCombo')}
              </Typography>
            </View>
          ) : null
        }
      />

      {/* Floating Action Button */}
      <Button
        title={t('profile.createNewCombo')}
        onPress={handleCreateCombo}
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
  combosList: {
    paddingHorizontal: 20,
    paddingBottom: 100,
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

export default ComboManagementScreen;

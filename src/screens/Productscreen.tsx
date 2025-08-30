import { View, Text, StyleSheet, TouchableOpacity, FlatList, RefreshControl } from 'react-native'
import React, { useState } from 'react'
import Typography from '../components/ui/Typography'
import theme from '../theme'
import { useTranslation } from 'react-i18next'
import { SafeAreaView } from 'react-native-safe-area-context'
import BackIcon from '../assets/icons/BackIcon'
import Input from '../components/ui/Input'
import SearchIcon from '../components/icons/SearchIcon'
import { NavigationService } from '../utils/NavigationService'
import Button from '../components/ui/Button'
import AddIcon from '../components/icons/AddIcon'
import { Divider } from 'react-native-paper'
import { useGetProductsQuery, useGetOtherSellerProductsQuery } from '../redux/apis/product.api'
import { ProductStatusEnum } from '../enums/ProductStatus.enum'
import ProductCard from '../components/ui/ProductCard'
import OtherSellerProductCard from '../components/ui/OtherSellerProductCard'
import { Product } from '../redux/apis/product.api'
import { useDispatch } from 'react-redux'
import { openSheet } from '../redux/slices/common.slice'
import { SheetContentType } from '../types/sheet-content.type'

const Productscreen = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState<'inventory' | 'other'>('inventory');
  const [searchText, setSearchText] = useState("")
  const [selectedStatus, setSelectedStatus] = useState<ProductStatusEnum>(ProductStatusEnum.ALL);
  const [currentPage, setCurrentPage] = useState(1);
  const [otherSellerPage, setOtherSellerPage] = useState(1);

  // Product status chips data
  const statusChips = [
    { key: ProductStatusEnum.ALL, label: 'All' },
    { key: ProductStatusEnum.ONHOLD, label: 'On Hold' },
    { key: ProductStatusEnum.DRAFT, label: 'Draft' },
    { key: ProductStatusEnum.ACTIVE, label: 'Active' },
    { key: ProductStatusEnum.INACTIVE, label: 'Inactive' },
    { key: ProductStatusEnum.REJECTED, label: 'Rejected' },
  ];

  // Fetch products with current status and page
  const { data: productsData, isLoading, refetch } = useGetProductsQuery({
    limit: 10,
    page: currentPage,
    productStatus: [selectedStatus],
    search: searchText || undefined,
  });

  // Fetch other seller products
  const { data: otherSellerData, isLoading: otherSellerLoading, refetch: otherSellerRefetch } = useGetOtherSellerProductsQuery({
    limit: 10,
    page: otherSellerPage,
    productStatus: [ProductStatusEnum.ACTIVE], // Always pass ACTIVE for other seller products
  });

  const handleAddProduct = () => {
    NavigationService.navigate('AddProduct');
  };

  const handleStatusChange = (status: ProductStatusEnum) => {
    setSelectedStatus(status);
    setCurrentPage(1); // Reset to first page when changing status
  };

  const handleLoadMore = () => {
    if (productsData?.r?.data?.totalPages && productsData.r.data.totalPages > currentPage) {
      setCurrentPage(prev => prev + 1);
    }
  };

  const handleOtherSellerLoadMore = () => {
    if (otherSellerData?.r?.data?.totalPages && otherSellerData.r.data.totalPages > otherSellerPage) {
      setOtherSellerPage(prev => prev + 1);
    }
  };

  const handleRefresh = () => {
    setCurrentPage(1);
    refetch();
  };

  const handleOtherSellerRefresh = () => {
    setOtherSellerPage(1);
    otherSellerRefetch();
  };

  const handleEditVariant = (variant: any) => {
    console.log('🔵 Edit Variant - Data being passed:', variant);
    dispatch(openSheet({
      contentType: SheetContentType.VARIANT_FORM,
      contentProps: {
        onSave: (updatedVariant: any) => {
          // The variant will be updated through the API call
          // We can refetch the data to get the latest state
          refetch();
        },
        productId: variant.productId,
        variantData: variant,
        isEditMode: true
      },
      config: {
        height: 'large',
      }
    }));
  };

  const handleDeleteVariant = (variant: any) => {
    // Handle delete variant
    console.log('Delete variant:', variant.id);
  };

  const handleToggleVariantStatus = (variant: any) => {
    // Handle toggle variant status (activate/deactivate)
    console.log('Toggle variant status:', variant.id, 'Current status:', variant.status);
    // TODO: Implement API call to toggle variant status
    // You can add your API call here to update the variant status
  };

  const handleCopyListing = (product: any) => {
    // Navigate to AddProduct screen with prefilled data
    NavigationService.navigate('AddProduct', {
      productName: product.productName,
      category: product.category,
      variants: product.variants || [],
      originalProductId: product.id,
      product:product
    });
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case ProductStatusEnum.ACTIVE:
        return '#10B981';
      case ProductStatusEnum.DRAFT:
        return '#6B7280';
      case ProductStatusEnum.INACTIVE:
        return '#F59E0B';
      case ProductStatusEnum.REJECTED:
        return '#EF4444';
      case ProductStatusEnum.PENDING:
        return '#3B82F6';
      case ProductStatusEnum.APPROVED:
        return '#10B981';
      default:
        return '#6B7280';
    }
  };

  const renderVariantItem = ({ item }: { item: any }) => {
    // Extract image URL from variantFiles array
    const imageUrl = item.variantFiles && item.variantFiles.length > 0 
      ? item.variantFiles[0].url 
      : undefined;

    // Determine if variant is active based on status
    const isActive = item.isActive

    return (
      <ProductCard
        status={item.status}
        title={item.productName}
        subtitle={item.variantName}
        price={item.price.toString()}
        quantity={item.stock}
        image={imageUrl}
        badge={{
          text: item.status,
          color: getStatusBadgeColor(item.status)
        }}
        onEdit={() => handleEditVariant(item)}
        onDelete={() => handleDeleteVariant(item)}
        showActions={true}
        isActive={isActive}
        onToggleStatus={() => handleToggleVariantStatus(item)}
      />
    );
  };

  const renderOtherSellerItem = ({ item }: { item: any }) => {
    // Extract image URL from first variant's first file
    const firstVariant = item.variants && item.variants.length > 0 ? item.variants[0] : null;
    const imageUrl = firstVariant?.variantFiles && firstVariant.variantFiles.length > 0 
      ? firstVariant.variantFiles[0].url 
      : undefined;

    // Calculate price range from all variants
    const prices = item.variants?.map((variant: any) => variant.price) || [];
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const priceRange = minPrice === maxPrice 
      ? `₹${minPrice}` 
      : `₹${minPrice} – ₹${maxPrice}`;

    // Get seller name (you might need to adjust this based on your data structure)
    const sellerName = item.sellerName || 'Unknown Seller';

    return (
      <OtherSellerProductCard
        title={item.productName}
        sellerName={sellerName}
        priceRange={priceRange}
        totalVariants={item.variants?.length || 0}
        image={imageUrl}
        onCopyListing={() => handleCopyListing(item)}
      />
    );
  };

  const renderStatusChips = () => (
    <View style={styles.chipsContainer}>
      <FlatList
        data={statusChips}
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

  const renderInventoryContent = () => (
    <View style={styles.contentContainer}>
      <Input
        value={searchText}
        onChangeText={setSearchText}
        placeholder={t('products.searchForProducts')}
        style={styles.input}
        startIcon={<SearchIcon size={24} />}
      />
      
      {renderStatusChips()}
      
      <FlatList
        data={productsData?.r?.data?.data?.flatMap(product => 
          product.variants.map(variant => ({
            ...variant,
            productName: product.productName,
            productId: product.id
          }))
        ) || []}
        renderItem={renderVariantItem}
        keyExtractor={(item) => `${item.productId}-${item.id}`}
        contentContainerStyle={styles.productsList}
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
                {t('products.noProductsFound')}
              </Typography>
              <Typography variant="textMd" style={styles.emptySubtext}>
                {searchText ? t('products.tryAdjustingSearch') : t('products.addFirstProduct')}
              </Typography>
            </View>
          ) : null
        }
      />
      
      <Button 
        title={t('products.addProduct')} 
        onPress={handleAddProduct} 
        style={styles.floatingButton} 
        startIcon={<AddIcon size={20} />}
      />
    </View>
  );

  const renderOtherSellerContent = () => (
    <View style={styles.contentContainer}>
      <FlatList
        data={otherSellerData?.r?.data?.data || []}
        renderItem={renderOtherSellerItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.productsList}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={otherSellerLoading}
            onRefresh={handleOtherSellerRefresh}
            colors={[theme.colors.primary[600]]}
          />
        }
        onEndReached={handleOtherSellerLoadMore}
        onEndReachedThreshold={0.1}
        ListEmptyComponent={
          !otherSellerLoading ? (
            <View style={styles.emptyContainer}>
              <Typography variant="textLg" style={styles.emptyText}>
                {t('products.noOtherSellerProducts')}
              </Typography>
              <Typography variant="textMd" style={styles.emptySubtext}>
                {t('products.noOtherSellerProductsDesc')}
              </Typography>
            </View>
          ) : null
        }
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.row1}>
        <TouchableOpacity onPress={() => NavigationService.navigate('MainTabs', { screen: 'Home' })}>
          <BackIcon />
        </TouchableOpacity>
        
        <Typography variant="displayXs" style={styles.label}>{t('products.manageProducts')}</Typography>
      </View>
      <Divider />

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'inventory' && styles.activeTab]}
          onPress={() => setActiveTab('inventory')}
        >
          <Typography
            variant="textMd"
            style={[styles.tabText, activeTab === 'inventory' && styles.activeTabText]}
          >
            {t('products.inventory')}
          </Typography>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'other' && styles.activeTab]}
          onPress={() => setActiveTab('other')}
        >
          <Typography
            variant="textMd"
            style={[styles.tabText, activeTab === 'other' && styles.activeTabText]}
          >
            {t('products.otherSeller')}
          </Typography>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      {activeTab === 'inventory' ? renderInventoryContent() : renderOtherSellerContent()}
    </SafeAreaView>
  )
}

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
    padding:16
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.primary[600],
  },
  tabText: {
    color: theme.colors.gray[500],
    fontWeight: '500',
  },
  activeTabText: {
    color: theme.colors.primary[600],
    fontWeight: '600',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 16,
    position: 'relative',
  },
  contentTitle: {
    color: theme.colors.gray[900],
    marginBottom: 8,
    fontWeight: '600',
  },
  contentText: {
    color: theme.colors.gray[700],
    lineHeight: 20,
  },
  input: {
    width: '100%',
  },
  floatingButton: {
    position: 'absolute',
    bottom: 12,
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
  floatingButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  chipsContainer: {
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  chipsContent: {
    paddingVertical: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: theme.colors.gray[100],
    marginRight: 8,
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
  },
  activeChip: {
    backgroundColor: theme.colors.primary[600],
    borderColor: '#073318',
  },
  chipText: {
    color: theme.colors.gray[700],
    fontWeight: '500',
  },
  activeChipText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  productsList: {
    paddingBottom: 120, // Add padding to prevent button from covering last item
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
  },
})

export default Productscreen


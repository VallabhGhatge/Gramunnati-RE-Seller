import { View, Text, StyleSheet, TouchableOpacity, FlatList, RefreshControl, Alert } from 'react-native'
import React, { useState, useEffect } from 'react'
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
import { useGetProductsQuery, useGetOtherSellerProductsQuery, useDeleteVariantMutation, useCreateVariantMutation } from '../redux/apis/product.api'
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
  const [debouncedSearchText, setDebouncedSearchText] = useState("")
  const [selectedStatus, setSelectedStatus] = useState<ProductStatusEnum>(ProductStatusEnum.ALL);
  const [currentPage, setCurrentPage] = useState(1);
  const [otherSellerPage, setOtherSellerPage] = useState(1);

  // Delete variant mutation
  const [deleteVariant, { isLoading: isDeletingVariant }] = useDeleteVariantMutation();
  
  // Create/Update variant mutation (used for toggling status by sending full payload)
  const [createVariant, { isLoading: isTogglingStatus }] = useCreateVariantMutation();

  // Debounce search text
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchText(searchText);
      console.log("effect ", searchText)
      setCurrentPage(1); // Reset to first page when search changes
    }, 500); // 500ms debounce

    return () => clearTimeout(timer);
  }, [searchText]);

  // Product status chips data
  const statusChips = [
    { key: ProductStatusEnum.ALL, label: t('products.all') },
    { key: ProductStatusEnum.ONHOLD, label: t('products.onHold') },
    { key: ProductStatusEnum.DRAFT, label: t('products.draft') },
    { key: ProductStatusEnum.ACTIVE, label: t('products.active') },
    { key: ProductStatusEnum.INACTIVE, label: t('products.inactive') },
    { key: ProductStatusEnum.REJECTED, label: t('products.rejected') },
  ];

  // Fetch products with current status and page
  const { data: productsData, isLoading, refetch } = useGetProductsQuery({
    limit: 10,
    page: currentPage,
    productStatus: [selectedStatus],
    search: debouncedSearchText || undefined,
  });

  // Fetch other seller products
  const { data: otherSellerData, isLoading: otherSellerLoading, refetch: otherSellerRefetch } = useGetOtherSellerProductsQuery({
    limit: 10,
    page: otherSellerPage,
    productStatus: [ProductStatusEnum.ACTIVE], // Always pass ACTIVE for other seller products
    search: debouncedSearchText || undefined,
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
    setSearchText("");
    setDebouncedSearchText("");
    refetch();
  };

  const handleOtherSellerRefresh = () => {
    setOtherSellerPage(1);
    setSearchText("");
    setDebouncedSearchText("");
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
    Alert.alert(
      t('products.deleteVariant'),
      t('products.deleteVariantConfirm', { variantName: variant.variantName }),
      [
        {
          text: t('products.cancel'),
          style: 'cancel',
        },
        {
          text: t('products.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('🔴 Deleting variant:', variant.id, 'for product:', variant.productId);
              await deleteVariant({
                productId: variant.productId,
                variantId: variant.id,
              }).unwrap();
              
              // Show success message
              Alert.alert(t('products.success'), t('products.variantDeletedSuccessfully'));
              
              // Refetch data to update the list
              refetch();
            } catch (error: any) {
              console.error('❌ Delete variant error:', error);
              Alert.alert(
                t('products.error'), 
                error?.data?.message || error?.message || t('products.failedToDeleteVariant')
              );
            }
          },
        },
      ]
    );
  };

  const handleToggleVariantStatus = async (variant: any) => {
    const newIsActiveStatus = !variant.isActive;
    const actionText = newIsActiveStatus ? t('products.activate') : t('products.deactivate');
    const actionTitle = newIsActiveStatus ? t('products.activateVariant') : t('products.deactivateVariant');
    const confirmMessage = newIsActiveStatus 
      ? t('products.activateVariantConfirm', { variantName: variant.variantName })
      : t('products.deactivateVariantConfirm', { variantName: variant.variantName });
    const successMessage = newIsActiveStatus 
      ? t('products.variantActivatedSuccessfully')
      : t('products.variantDeactivatedSuccessfully');
    const errorMessage = newIsActiveStatus 
      ? t('products.failedToActivateVariant')
      : t('products.failedToDeactivateVariant');
    
    Alert.alert(
      actionTitle,
      confirmMessage,
      [
        {
          text: t('products.cancel'),
          style: 'cancel',
        },
        {
          text: actionText,
          onPress: async () => {
            try {
              console.log('🔵 Toggling variant status:', {
                variantId: variant.id,
                productId: variant.productId,
                currentStatus: variant.isActive,
                newStatus: newIsActiveStatus,
              });

              // Build full payload using the create/update variant endpoint (with variantId)
              const normalizedTags = Array.isArray(variant.tags)
                ? variant.tags
                : (typeof variant.tags === 'string' && variant.tags.length > 0
                    ? variant.tags.split(',').map((t: string) => t.trim())
                    : []);

              await createVariant({
                productId: variant.productId,
                data: {
                  variantId: variant.id,
                  variantName: variant.variantName || variant.name || '',
                  description: variant.description || '',
                  price: typeof variant.price === 'number' ? variant.price : parseFloat(variant.price || '0'),
                  stock: typeof variant.stock === 'number' ? variant.stock : parseInt(variant.stock || '0'),
                  tags: normalizedTags,
                  isActive: newIsActiveStatus,
                },
              }).unwrap();
              
              // Show success message
              Alert.alert(t('products.success'), successMessage);
              
              // Refetch data to update the list
              refetch();
            } catch (error: any) {
              console.error('❌ Toggle variant status error:', error);
              Alert.alert(
                t('products.error'),
                error?.data?.message || error?.message || errorMessage
              );
            }
          },
        },
      ]
    );
  };

  const handleCopyListing = (product: any) => {
    // Navigate to AddProduct screen with prefilled data
    NavigationService.navigate('AddProduct', {
      productName: product.productName,
      productCode:product.productCode,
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
        title={`${item.productName}${item.productCode ? ` (${item.productCode})` : ''}`}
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
            productId: product.id,
            productCode: product.productCode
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
      <Input
        value={searchText}
        onChangeText={setSearchText}
        placeholder={t('products.searchForProducts')}
        style={styles.input}
        startIcon={<SearchIcon size={24} />}
      />
      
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
                {searchText ? t('products.noProductsFound') : t('products.noOtherSellerProducts')}
              </Typography>
              <Typography variant="textMd" style={styles.emptySubtext}>
                {searchText ? t('products.tryAdjustingSearch') : t('products.noOtherSellerProductsDesc')}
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
    position: 'relative'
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
    fontWeight:400,
    textAlign:'center'
  },
})

export default Productscreen


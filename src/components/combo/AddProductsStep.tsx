import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, FlatList, Alert, Image } from 'react-native';
import Typography from '../ui/Typography';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { ComboFormData } from '../../screens/CreateComboScreen';
import { useGetProductsQuery, Product, ProductVariant } from '../../redux/apis/product.api';
import theme from '../../theme';
import SearchIcon from '../icons/SearchIcon';
import TrashIcon from '../icons/TrashIcon';
import { ScrollView } from 'react-native-gesture-handler';

interface AddProductsStepProps {
  formData: ComboFormData;
  updateFormData: (updates: Partial<ComboFormData>) => void;
  onNext: () => void;
  onPrevious: () => void;
}

interface ProductOption {
  key: string;
  label: string;
  value: string;
  product: Product;
  variant: ProductVariant;
}

const AddProductsStep: React.FC<AddProductsStepProps> = ({
  formData,
  updateFormData,
  onNext,
  onPrevious,
}) => {
  const [searchText, setSearchText] = useState('');
  const searchRef = useRef<View>(null);

  // Fetch products for selection
  const { data: productsData, isLoading: isSearching } = useGetProductsQuery({
    limit: 50,
    page: 1,
    productStatus: ['active'],
    search: searchText || undefined,
  });

  // Generate product options
  const productOptions: ProductOption[] = React.useMemo(() => {
    if (!productsData?.r?.data?.data) return [];
    
    const options: ProductOption[] = [];
    
    productsData.r.data.data.forEach(product => {
      product.variants.forEach(variant => {
        options.push({
          key: `${product.id}-${variant.id}`,
          label: `${product.productName} - ${variant.variantName} (₹${variant.price})`,
          value: `${product.id}-${variant.id}`,
          product,
          variant,
        });
      });
    });
    
    return options;
  }, [productsData]);

  const handleProductSelect = (option: ProductOption) => {
    const newProduct = {
      productId: option.product.id,
      variantId: option.variant.id,
      product: option.product,
      variant: option.variant,
    };

    // Check if product is already selected
    const isAlreadySelected = formData.selectedProducts.some(
      p => p.productId === newProduct.productId && p.variantId === newProduct.variantId
    );

    if (!isAlreadySelected) {
      updateFormData({
        selectedProducts: [...formData.selectedProducts, newProduct]
      });
      // Clear search after selection
      setSearchText('');
    }
  };

  const handleRemoveProduct = (productId: number, variantId: number) => {
    const updatedProducts = formData.selectedProducts.filter(
      p => !(p.productId === productId && p.variantId === variantId)
    );
    updateFormData({ selectedProducts: updatedProducts });
  };

  const handleNext = () => {
    if (formData.selectedProducts.length === 0) {
      Alert.alert('Error', 'Please select at least one product for the combo');
      return;
    }
    onNext();
  };

  const renderProductCard = ({ item }: { item: any }) => (
    <View style={styles.productCard}>
      <View style={styles.productImage}>
        {item.variant.variantFiles?.[0]?.url ? (
          <Image 
            source={{ uri: item.variant.variantFiles[0].url }} 
            style={styles.productImageContent}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Typography variant="textXs" style={styles.imageText}>
              No Image
            </Typography>
          </View>
        )}
      </View>
      
      <View style={styles.productInfo}>
        <Typography variant="textMd" style={styles.productName}>
          {item.product.productName}
        </Typography>
        <Typography variant="textSm" style={styles.productSize}>
          Size {item.variant.variantName}
        </Typography>
        <Typography variant="textMd" style={styles.productPrice}>
          ₹{item.variant.price}
        </Typography>
      </View>
      
      <TouchableOpacity
        style={styles.removeButton}
        onPress={() => handleRemoveProduct(item.productId, item.variantId)}
      >
        <TrashIcon size={16} color={theme.colors.error[600]} />
      </TouchableOpacity>
    </View>
  );

  const renderProductOption = ({ item }: { item: ProductOption }) => {
    const isSelected = formData.selectedProducts.some(
      p => p.productId === item.product.id && p.variantId === item.variant.id
    );

    return (
      <TouchableOpacity
        style={[
          styles.productOption,
          isSelected && styles.selectedProductOption
        ]}
        onPress={() => handleProductSelect(item)}
        activeOpacity={0.7}
      >
        {/* Product Image */}
        <View style={styles.productOptionImage}>
          {item.variant.variantFiles?.[0]?.url ? (
            <Image 
              source={{ uri: item.variant.variantFiles[0].url }} 
              style={styles.productOptionImageContent}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.productOptionImagePlaceholder}>
              <Typography variant="textXs" style={styles.productOptionImageText}>
                No Image
              </Typography>
            </View>
          )}
        </View>

        <View style={styles.productOptionInfo}>
          <Typography 
            variant="textMd" 
            style={[
              styles.productOptionName,
              isSelected && styles.selectedProductOptionText
            ]}
          >
            {item.product.productName}
          </Typography>
          <Typography 
            variant="textSm" 
            style={[
              styles.productOptionSize,
              isSelected && styles.selectedProductOptionText
            ]}
          >
            {item.variant.variantName} - ₹{item.variant.price}
          </Typography>
        </View>
        {isSelected && (
          <Typography variant="textSm" style={styles.selectedBadge}>
            Selected
          </Typography>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Search Section with Autocomplete */}
        <View style={styles.searchContainer}>
          <Typography variant="textSm" style={styles.searchLabel}>
            Search products.
          </Typography>
          <View ref={searchRef} style={styles.searchWrapper}>
            <Input
              value={searchText}
              onChangeText={setSearchText}
              placeholder="Search for products to add to combo"
              style={styles.searchInput}
              startIcon={<SearchIcon size={20} />}
            />
            
            {/* Autocomplete Dropdown */}
            {searchText && (
              <View style={styles.autocompleteDropdown}>
                {isSearching ? (
                  <View style={styles.loadingContainer}>
                    <Typography variant="textSm" style={styles.loadingText}>
                      Searching...
                    </Typography>
                  </View>
                ) : productOptions.length > 0 ? (
                  <FlatList
                    data={productOptions.slice(0, 5)} // Show only first 5 results
                    renderItem={renderProductOption}
                    keyExtractor={(item) => item.key}
                    style={styles.autocompleteList}
                    showsVerticalScrollIndicator={false}
                  />
                ) : (
                  <View style={styles.noResultsContainer}>
                    <Typography variant="textSm" style={styles.noResultsText}>
                      No products found for "{searchText}"
                    </Typography>
                  </View>
                )}
              </View>
            )}
          </View>
        </View>

        {/* Selected Products List */}
        <View style={styles.selectedProductsSection}>
          <Typography variant="textSm" style={styles.sectionTitle}>
            Selected Products ({formData.selectedProducts.length})
          </Typography>
          
          <FlatList
            data={formData.selectedProducts}
            renderItem={renderProductCard}
            keyExtractor={(item) => `${item.productId}-${item.variantId}`}
            style={styles.selectedProductsList}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Typography variant="textMd" style={styles.emptyText}>
                  No products selected yet
                </Typography>
              </View>
            }
          />
        </View>
      </ScrollView>

      {/* Navigation Buttons - Fixed at bottom */}
      <View style={styles.buttonContainer}>
        <View style={styles.buttonRow}>
          <Button
            title="Cancel"
            onPress={() => {}}
            variant="outline"
            style={styles.button}
          />
          <Button
            title="Previous"
            onPress={onPrevious}
            variant="outline"
            style={styles.button}
          />
          <Button
            title="Next"
            onPress={handleNext}
            style={styles.button}
            disabled={formData.selectedProducts.length === 0}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flex: 1,
    padding: 20,
  },
  searchContainer: {
    marginBottom: 24,
  },
  searchLabel: {
    color: theme.colors.gray[800],
    marginBottom: 8,
    fontWeight: '500',
  },
  searchWrapper: {
    position: 'relative',
    zIndex: 1000,
  },
  searchInput: {
    width: '100%',
  },
  sectionTitle: {
    color: theme.colors.gray[800],
    marginBottom: 16,
    fontWeight: '500',
  },
  autocompleteDropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
    borderTopWidth: 0,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 1001,
  },
  autocompleteList: {
    maxHeight: 200,
  },
  loadingContainer: {
    padding: 16,
    alignItems: 'center',
  },
  loadingText: {
    color: theme.colors.gray[500],
    fontStyle: 'italic',
  },
  noResultsContainer: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
    borderTopWidth: 0,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 1001,
  },
  noResultsText: {
    color: theme.colors.gray[500],
    textAlign: 'center',
    fontWeight:400
  },
  productOption: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[100],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  productOptionImage: {
    width: 40,
    height: 40,
    borderRadius: 6,
    marginRight: 12,
    backgroundColor: theme.colors.gray[100],
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  productOptionImageContent: {
    width: '100%',
    height: '100%',
    borderRadius: 6,
  },
  productOptionImagePlaceholder: {
    width: 30,
    height: 30,
    borderRadius: 4,
    backgroundColor: theme.colors.gray[200],
    justifyContent: 'center',
    alignItems: 'center',
  },
  productOptionImageText: {
    color: theme.colors.gray[500],
    fontSize: 10,
  },
  productOptionInfo: {
    flex: 1,
  },
  productOptionName: {
    color: theme.colors.gray[800],
    fontWeight: '500',
    marginBottom: 2,
    fontSize: 14,
  },
  productOptionSize: {
    color: theme.colors.gray[600],
    fontSize: 12,
  },
  selectedProductOption: {
    backgroundColor: theme.colors.primary[50],
    borderColor: theme.colors.primary[200],
    borderWidth: 1,
  },
  selectedProductOptionText: {
    color: theme.colors.primary[700],
  },
  selectedBadge: {
    color: theme.colors.primary[600],
    fontWeight: '600',
    fontSize: 12,
  },
  selectedProductsSection: {
    marginBottom: 24,
  },
  selectedProductsList: {
    minHeight: 200,
  },
  productCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.gray[50],
    borderRadius: 12,
    padding: 16,
    marginBottom: 12
  },
  productImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
    backgroundColor: theme.colors.gray[100],
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  productImageContent: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  imagePlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 6,
    backgroundColor: theme.colors.gray[200],
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageText: {
    color: theme.colors.gray[500],
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    color: theme.colors.gray[800],
    fontWeight: '600',
    marginBottom: 4,
  },
  productSize: {
    color: theme.colors.gray[600],
    marginBottom: 4,
  },
  productPrice: {
    color: theme.colors.gray[800],
    fontWeight: '500',
  },
  removeButton: {
    padding: 8,
  },
  emptyState: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    color: theme.colors.gray[500],
  },
  buttonContainer: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[100],
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  button: {
    flex: 1,
  },
});

export default AddProductsStep;

import { View, StyleSheet, FlatList } from 'react-native'
import React, { useState, useEffect } from 'react'
import Typography from '../components/ui/Typography'
import theme from '../theme'
import { useTranslation } from 'react-i18next'
import { SafeAreaView } from 'react-native-safe-area-context'
import BackIcon from '../assets/icons/BackIcon'
import { TouchableOpacity } from 'react-native'
import { NavigationService } from '../utils/NavigationService'
import { Divider } from 'react-native-paper'
import Input from '../components/ui/Input'
import SearchInput from '../components/ui/SearchInput'
import { productCategories } from '../components/onboarding/CategoriesForm'
import Button from '../components/ui/Button'
import { useDispatch } from 'react-redux'
import { openSheet } from '../redux/slices/common.slice'
import { SheetContentType } from '../types/sheet-content.type'
import { useSearchProductsQuery, useSubmitForReviewMutation, useCreateProductMutation } from '../redux/apis/product.api'
import { Product } from '../redux/apis/product.api'
import ProductCard from '../components/ui/ProductCard'
import { useUserData } from '../hooks/useUserData'
import { ProductStatusEnum } from '../enums/ProductStatus.enum'

const AddProductScreen = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const [productName, setProductName] = useState("")
  const [category, setCategory] = useState("")
  const [variants, setVariants] = useState<any[]>([])
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const { userData, isUserDataLoaded } = useUserData();

  // Create sections for FlatList
  const renderSections = () => {
    const sections = [
      {
        id: 'productName',
        type: 'input',
        title: t('Product name'),
        content: (
          <View style={styles.searchContainer}>
            <SearchInput
              value={productName}
              onChangeText={handleProductNameChange}
              placeholder={t('Enter product name')}
              style={styles.input}
              searchResults={searchResults?.r?.data?.data || []}
              onSelectResult={handleProductSelect}
              isLoading={isSearching}
            />
          </View>
        )
      },
      {
        id: 'category',
        type: 'input',
        title: t('Category'),
        content: (
          <Input
            value={category}
            type="select"
            options={productCategories.map(({ key, label }) => ({ key, label, value: key }))}
            onSelect={val => {
              setCategory(val);
            }}
            placeholder={t('Select category')}
            style={styles.input}
          />
        )
      }
    ];

    // Add variants section if there are variants
    if (variants.length > 0) {
      sections.push({
        id: 'variants',
        type: 'variants',
        title: '',
        content: (
          <View style={styles.variantsContainer}>
            {variants.map((variant, index) => (
              <ProductCard
                image={variant?.variantFiles && variant.variantFiles?.length > 0
                  ? variant.variantFiles?.[0].url || variant.variantFiles?.[0].uri :
                  variant.files && variant.files?.length > 0 ?
                    variant.files?.[0].url || variant.files?.[0].uri
                    : undefined}
                key={index}
                title={variant.name || variant.variantName || `Variant ${index + 1}`}
                price={variant.price}
                quantity={variant.stock}
                onEdit={() => handleEditVariant(variant)}
                onDelete={() => console.log('Delete variant:', variant)}
              />
            ))}
          </View>
        )
      });
    }

    // Add add variant button
    sections.push({
      id: 'addVariant',
      type: 'button',
      title: '',
      content: (
        <Button
          variant='outline'
          title={isCreatingProduct ? 'Creating Product...' : 'Add New Variant'}
          onPress={handleAddVariant}
          style={{ marginTop: 12, marginBottom: 12 }}
          disabled={isCreatingProduct}
        />
      )
    });

    return sections;
  };

  // Submit for review mutation
  const [submitForReview, { isLoading: isSubmitting }] = useSubmitForReviewMutation();
  
  // Create product mutation
  const [createProduct, { isLoading: isCreatingProduct }] = useCreateProductMutation();

  // Search products when user types
  const { data: searchResults, isLoading: isSearching } = useSearchProductsQuery(
    { search: searchQuery,productStatus:['active','draft'], limit: 10, page: 1 },
    { skip: searchQuery.length < 2 }
  );

  const handleProductSelect = (product: Product) => {
     console.log("Inside Handle select User Id", userData?.id)
    if (product.status === ProductStatusEnum.ACCEPTED || userData?.sellerProfile?.id === product.sellerId) {
      console.log("Adopt")
      setSelectedProduct(product);
      setProductName(product.productName);
      setCategory(product.category);
      setVariants(product.variants);
      setSearchQuery("");
    }
    
  };

  const handleProductNameChange = (text: string) => {
    setProductName(text);
    setSearchQuery(text);
    if (selectedProduct && text !== selectedProduct.productName) {
      setSelectedProduct(null);
      setCategory("");
      setVariants([]);
    }
  };

  const handleGoBack = () => {
    NavigationService.goBack();
  };

  const handleAddVariant = async () => {
    if (!selectedProduct?.id) {
      // Check if we have the required fields to create a new product
      if (!productName.trim() || !category.trim()) {
        // Show alert that product name and category are required
        console.log("Please enter product name and select category first");
        return;
      }

      try {
        // Create a new product first
        const result = await createProduct({
          productName: productName.trim(),
          category: category,
        }).unwrap();
        
        console.log("Product created successfully:", result);
        
        // Set the newly created product as selected product
        const newProduct = result.r.data.data;
        setSelectedProduct(newProduct);
        
        // Now open the variant form with the new product ID
        dispatch(openSheet({
          contentType: SheetContentType.VARIANT_FORM,
          contentProps: {
            onSave: (variant: any) => {
              setVariants(prev => [...prev, variant]);
            },
            productId: newProduct.id
          },
          config: {
            height: 'large',
          }
        }));
      } catch (error) {
        console.error("Failed to create product:", error);
        // You might want to show an error message to the user here
      }
    } else {
      // Product already exists, open variant form directly
      dispatch(openSheet({
        contentType: SheetContentType.VARIANT_FORM,
        contentProps: {
          onSave: (variant: any) => {
            setVariants(prev => [...prev, variant]);
          },
          productId: selectedProduct.id
        },
        config: {
          height: 'large',
        }
      }));
    }
  };

  const handleEditVariant = (variant: any) => {
    if (!selectedProduct?.id) {
      console.log("No product selected");
      return;
    }

    dispatch(openSheet({
      contentType: SheetContentType.VARIANT_FORM,
      contentProps: {
        onSave: (updatedVariant: any) => {
          // Update the variant in the list
          setVariants(prev => prev.map(v => 
            v.id === variant.id ? { ...v, ...updatedVariant } : v
          ));
        },
        productId: selectedProduct.id,
        variantData: variant,
        isEditMode: true
      },
      config: {
        height: 'large',
      }
    }));
  };

  const handleAddNewProduct = async () => {
    if (!selectedProduct?.id) {
      // Show alert that product needs to be selected first
      console.log("Please select a product first");
      return;
    }

    try {
      const result = await submitForReview(selectedProduct.id).unwrap();
      console.log("Product submitted for review successfully:", result);
      
      // Navigate to Products tab
      NavigationService.navigate('MainTabs', { screen: 'Products' });
    } catch (error) {
      console.error("Failed to submit product for review:", error);
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.sectionContainer}>
      {item.title && (
        <Typography variant="textSm" style={styles.label}>{item.title}</Typography>
      )}
      {item.content}
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleGoBack}>
          <BackIcon />
        </TouchableOpacity>
        <Typography variant="displayXs" style={styles.title}>
          {t('products.addProduct')}
        </Typography>
      </View>

      <Divider />

      <View style={{ flex: 1 }}>
        <FlatList
          data={renderSections()}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 16 }}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled={true}
        />

        {/* Fixed bottom button */}
        <View style={styles.bottomButtonContainer}>
          <Button 
            variant='primary' 
            title={isSubmitting ? 'Submitting...' : 'Add New Product'} 
            onPress={handleAddNewProduct} 
            disabled={isSubmitting || !selectedProduct?.id} 
          />
        </View>
      </View>

    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF'
  },
  header: {
    display: 'flex',
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
  },
  title: {
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 20,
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
  label: {
    color: theme.colors.gray[700],
    fontWeight: '500',
    marginBottom: 4,
    marginTop: 12,
  },
  input: {
    width: '100%',
  },
  variantsContainer: {
  },
  variantsTitle: {
    color: theme.colors.gray[900],
    fontWeight: '600',
    marginBottom: 8,
  },
  variantItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: 'white',
    borderRadius: 6,
    marginBottom: 4,
  },
  variantName: {
    color: theme.colors.gray[900],
    fontWeight: '500',
  },
  variantPrice: {
    color: theme.colors.primary[600],
    fontWeight: '600',
  },
  selectedProductContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: theme.colors.primary[50],
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.primary[200],
  },
  selectedProductTitle: {
    color: theme.colors.primary[700],
    fontWeight: '600',
    marginBottom: 8,
  },
  selectedProductInfo: {
    gap: 4,
  },
  selectedProductName: {
    color: theme.colors.gray[900],
    fontWeight: '600',
  },
  selectedProductCategory: {
    color: theme.colors.gray[700],
    fontWeight: '500',
  },
  selectedProductVariants: {
    color: theme.colors.primary[600],
    fontWeight: '500',
  },
  searchContainer: {
    marginBottom: 8,
    zIndex: 9999,
  },
  selectedProductIndicator: {
    marginTop: 12,
    padding: 12,
    backgroundColor: theme.colors.primary[50],
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.primary[200],
  },
  selectedProductText: {
    color: theme.colors.primary[700],
    fontWeight: '600',
  },
  bottomButtonContainer: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[200],
  },
  sectionContainer: {
    marginBottom: 16,
  },
})

export default AddProductScreen 
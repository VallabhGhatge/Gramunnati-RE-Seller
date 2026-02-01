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
import Button from '../components/ui/Button'
import { useDispatch } from 'react-redux'
import { openSheet } from '../redux/slices/common.slice'
import { SheetContentType } from '../types/sheet-content.type'
import { useSearchProductsQuery, useSubmitForReviewMutation, useCreateProductMutation, useCopyProductMutation, useCopyVariantMutation } from '../redux/apis/product.api'
import { Product } from '../redux/apis/product.api'
import ProductCard from '../components/ui/ProductCard'
import { useUserData } from '../hooks/useUserData'
import { ProductStatusEnum } from '../enums/ProductStatus.enum'
import { useRoute } from '@react-navigation/native'
import { MainStackParamList } from '../navigation/MainStackNavigator'
import type { RouteProp } from '@react-navigation/native'
import { useGetMyCategoriesQuery } from '../redux/apis/onboarding.api'

// Helper function to format category name (e.g., "SEEDS" -> "Seeds")
const formatCategoryName = (name: string): string => {
  return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
};

const AddProductScreen = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const route = useRoute<RouteProp<MainStackParamList, 'AddProduct'>>();

  const [productName, setProductName] = useState(route.params?.productName || "")
  const [category, setCategory] = useState(route.params?.category || "")
  const [productCode, setProductCode] = useState(route.params?.productCode || "")
  const [variants, setVariants] = useState<any[]>(route.params?.variants || [])
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [isCopyingProduct, setIsCopyingProduct] = useState(false)
  const [originalProductId, setOriginalProductId] = useState<number | null>(null)
  const [productAlreadyCreated, setProductAlreadyCreated] = useState(false)
  const { userData, isUserDataLoaded } = useUserData();

  // Fetch user's categories
  const { data: myCategoriesResponse, isLoading: isLoadingCategories } = useGetMyCategoriesQuery();
  
  // Transform user's categories to match Input component format
  const userCategories = React.useMemo(() => {
    const categories = myCategoriesResponse?.r?.data || [];
    return categories.map((cat: any) => ({
      key: cat.category,
      label: formatCategoryName(cat.category),
      value: cat.category,
    }));
  }, [myCategoriesResponse]);

  // Initialize form with route params if provided
  useEffect(() => {
    if (route.params?.product) {
      setSelectedProduct(route.params.product);
    }
    if (route.params?.productName) {
      setProductName(route.params.productName);
    }
    if (route.params?.category) {
      setCategory(route.params.category);
    }
    if (route.params?.variants) {
      // Transform variants to match the expected format for the form
      const transformedVariants = route.params.variants.map((variant: any) => ({
        id: variant.id,
        name: variant.variantName || variant.name,
        variantName: variant.variantName || variant.name,
        price: variant.price?.toString() || '0',
        stock: variant.stock || 0,
        description: variant.description || '',
        variantFiles: variant.variantFiles || [],
        files: variant.variantFiles || [], // For compatibility with existing code
        tags: variant.tags || [],
        isActive: variant.isActive || true,
        status: variant.status || 'DRAFT'
      }));
      setVariants(transformedVariants);
    }

    // Check if this is a copy listing operation (has variants from route params)
    if (route.params?.variants && route.params.variants.length > 0) {
      setIsCopyingProduct(true);
      if (route.params?.originalProductId) {
        setOriginalProductId(route.params.originalProductId);
      }
    }
  }, [route.params]);

  // Create sections for FlatList
  const renderSections = () => {
    const sections = [
      {
        id: 'productName',
        type: 'input',
        title: t('products.productName'),
        content: (
          <View style={styles.searchContainer}>
            <SearchInput
              value={productName}
              onChangeText={(text)=>handleProductNameChange(text)}
              placeholder={t('products.enterProductName')}
              style={styles.input}
              searchResults={searchResults?.r?.data?.data || []}
              onSelectResult={handleProductSelect}
              isLoading={isSearching}
              disabled={isCopyingProduct} // Disable during copy operation
            />
          </View>
        )
      },
      {
        id: 'category',
        type: 'input',
        title: t('products.category'),
        content: (
          <Input
            value={category}
            type="select"
            options={userCategories}
            onSelect={val => {
              setCategory(val);
            }}
            placeholder={isLoadingCategories ? t('common.loading') || 'Loading...' : (userCategories.length === 0 ? t('categories.noCategoriesAvailable') || 'No categories available' : t('products.selectCategory'))}
            style={styles.input}
            disabled={isCopyingProduct || isLoadingCategories || userCategories.length === 0} // Disable during copy operation or when loading
          />
        )
      },
      {
        id: 'productCode',
        type: 'input',
        title: t('products.productCode'),
        content: (
          <Input
            value={productCode}
            type="text"
            onChangeText={setProductCode}
            placeholder={t('products.enterProductCode')}
            style={styles.input}
            disabled={isCopyingProduct}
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
                key={variant.id || index}
                title={variant.name || variant.variantName || `Variant ${index + 1}`}
                price={variant.price?.toString() || '0'}
                quantity={variant.stock || 0}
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
          title={isCreatingProduct ? t('products.creatingProduct') : t('products.addNewVariant')}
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

  // Copy product and variant mutations
  const [copyProduct, { isLoading: isCopyingProductMutation }] = useCopyProductMutation();
  const [copyVariant, { isLoading: isCopyingVariant }] = useCopyVariantMutation();

  // Search products when user types
  const { data: searchResults, isLoading: isSearching } = useSearchProductsQuery(
    { search: searchQuery, productStatus: ['active', 'draft'], limit: 10, page: 1 },
    { skip: searchQuery.length < 2 }
  );

  const handleProductSelect = (product: Product) => {
    console.log("Inside Handle select User Id", userData?.id)
    if (product.status === ProductStatusEnum.ACCEPTED || userData?.sellerProfile?.id === product.sellerId) {
      console.log("Adopt")
      // setIsCopyingProduct(true)
      setSelectedProduct(product);
      setProductName(product.productName);
      setProductCode(product.productCode);
      setOriginalProductId(product.id)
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
    if (isCopyingProduct && originalProductId) {
      console.log(isCopyingProduct, originalProductId)
      console.log(selectedProduct)
      if (productAlreadyCreated || (selectedProduct?.sellerId===userData?.sellerProfile?.id)) {
        dispatch(openSheet({
          contentType: SheetContentType.VARIANT_FORM,
          contentProps: {
            onSave: (variant: any) => {
              setVariants(prev => [...prev, variant]);
            },
            productId: selectedProduct?.id
          },
          config: {
            height: 'large',
          }
        }));
      } else {
        const copyProductResult = await copyProduct({
          productName: productName.trim(),
          category: category,
          copiedProductId: originalProductId,
        }).unwrap();
        let newProduct = selectedProduct;
        newProduct = copyProductResult.r.data.data;
        setSelectedProduct(newProduct);
        setProductAlreadyCreated(true);
        
        // Clear search query to prevent search results from appearing
        setSearchQuery("");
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
      }
    }

    else if (!selectedProduct?.id) {
      // Check if we have the required fields to create a new product
      if (!productName.trim() || !category.trim()) {
        // Show alert that product name and category are required
        console.log(t('products.pleaseEnterProductNameAndCategory'));
        return;
      }

      try {
        // Create a new product first
        const result = await createProduct({
          productName: productName.trim(),
          category: category,
          productCode:productCode
        }).unwrap();

        console.log("Product created successfully:", result);

        // Set the newly created product as selected product
        const newProduct = result.r.data.data;
        setSelectedProduct(newProduct);
        
        // Clear search query to prevent search results from appearing
        setSearchQuery("");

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
        console.error(t('products.failedToCreateProduct'), error);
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

    console.log("COPY MODE?", isCopyingProduct)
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
        isEditMode: true,
        isCopyMode: isCopyingProduct
      },
      config: {
        height: 'large',
      }
    }));
  };

  const handleAddNewProduct = async () => {
    console.log('🔄 handleAddNewProduct called');
    console.log('📊 Current state:', {
      isCopyingProduct,
      productAlreadyCreated,
      selectedProduct: selectedProduct?.id,
      originalProductId,
      variantsCount: variants.length
    });

    if (isCopyingProduct && originalProductId) {
      // Handle copy listing flow
      try {
        let newProduct = selectedProduct;

        // Step 1: Create product if not already created
        if (!productAlreadyCreated) {
          console.log('📝 Creating product for copy operation...');
          const copyProductResult = await copyProduct({
            productName: productName.trim(),
            category: category,
            copiedProductId: originalProductId,
          }).unwrap();

          console.log("✅ Product copied successfully:", copyProductResult);
          newProduct = copyProductResult.r.data.data;
          setSelectedProduct(newProduct);
          
          // Clear search query to prevent search results from appearing
          setSearchQuery("");
        } else {
          console.log('📝 Product already created, using existing product:', newProduct?.id);
        }

        // Step 2: Copy only the original variants (not user-added ones)
        // Filter out variants that were added by the user (they don't have copiedVariantId)
        const originalVariants = variants.filter(variant => variant.id && variant.id > 0);
        const userAddedVariants = variants.filter(variant => !variant.id || variant.id <= 0);

        console.log('📊 Variants breakdown:', {
          originalVariants: originalVariants.length,
          userAddedVariants: userAddedVariants.length,
          totalVariants: variants.length
        });

        if (originalVariants.length > 0) {
          console.log('🔄 Copying original variants...');
          const copyVariantPromises = originalVariants.map(async (variant, index) => {
            try {
              console.log(`🔄 Copying original variant ${index + 1}/${originalVariants.length}:`, variant.variantName || variant.name);

              // Simplified copy variant - only send required fields
              const copyVariantResult = await copyVariant({
                productId: newProduct!.id,
                data: {
                  variantName: variant.variantName || variant.name,
                  description: variant.description || '',
                  price: parseInt(variant.price) || 0,
                  stock: variant.stock || 0,
                  tags: variant.tags || [],
                  files: [], // Don't send files for copy operation
                  copiedProductId: originalProductId,
                  copiedVariantId: variant.id,
                }
              }).unwrap();

              console.log(`✅ Original variant ${index + 1} copied successfully:`, copyVariantResult);
              return copyVariantResult.r.data;
            } catch (error) {
              console.error(`❌ Failed to copy original variant ${index + 1}:`, error);
              console.error('Variant data:', variant);
              throw error;
            }
          });

          // Wait for all original variants to be copied
          try {
            await Promise.all(copyVariantPromises);
            console.log('✅ All original variants copied successfully');
          } catch (error) {
            console.error('⚠️ Some original variants failed to copy, but continuing with the process:', error);
          }
        } else {
          console.log('ℹ️ No original variants to copy');
        }

        // Step 3: Submit for review
        // console.log('📝 Submitting product for review...');
        // const submitResult = await submitForReview(newProduct!.id).unwrap();
        // console.log("✅ Copied product submitted for review successfully:", submitResult);

        // Navigate to Products tab
        NavigationService.navigate('MainTabs', { screen: 'Products' });

      } catch (error) {
        console.error("❌ Failed to copy product:", error);
        // You might want to show an error message to the user here
      }
    }
    else if (!selectedProduct?.id) {
      // Handle normal product creation flow
      console.log("⚠️ Please select a product first");
      return;
    }
    else {
      try {
        console.log('📝 Submitting normal product for review...');
        const result = await submitForReview(selectedProduct.id).unwrap();
        console.log("✅ Product submitted for review successfully:", result);
        // Navigate to Products tab
        NavigationService.navigate('MainTabs', { screen: 'Products' });
      } catch (error) {
        console.error("❌ Failed to submit product for review:", error);
      }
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
            title={
              isSubmitting ? t('products.submitting') :
                isCopyingProductMutation || isCopyingVariant ? t('products.copyingProduct') :
                  isCopyingProduct ? t('products.copyProduct') : t('products.addNewProduct')
            }
            onPress={handleAddNewProduct}
            disabled={
              isSubmitting ||
              isCopyingProductMutation ||
              isCopyingVariant ||
              (!isCopyingProduct && !selectedProduct?.id)
            }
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
    // marginBottom: 8,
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
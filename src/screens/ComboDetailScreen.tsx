import React, { useState, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Image, FlatList, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Divider } from 'react-native-paper';
import Typography from '../components/ui/Typography';
import BackIcon from '../assets/icons/BackIcon';
import { NavigationService } from '../utils/NavigationService';
import { useGetComboQuery } from '../redux/apis/product.api';
import theme from '../theme';

const { width: screenWidth } = Dimensions.get('window');

const ComboDetailScreen = () => {
  const { t } = useTranslation();
  const route = useRoute<any>();
  const comboId = route.params?.comboId as number;
  const { data, isLoading } = useGetComboQuery(comboId);
  const combo = data?.r?.data;

  // All hooks must be called before any conditional returns
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatPrice = (price: number) => {
    return `₹${price.toLocaleString('en-IN')}`;
  };

  const handleBack = () => {
    NavigationService.goBack();
  };

  const handleScroll = (event: any) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffsetX / screenWidth);
    setCurrentImageIndex(index);
  };

  const renderImageItem = ({ item, index }: { item: string; index: number }) => (
    <View style={styles.imageItemContainer}>
      <Image source={{ uri: item }} style={styles.comboImage} resizeMode="cover" />
    </View>
  );

  if (isLoading || !combo) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <BackIcon color={theme.colors.gray[800]} size={24} />
          </TouchableOpacity>
          <Typography variant="displayXs" style={styles.headerTitle}>
            {t('profile.comboDetails') || 'Combo Details'}
          </Typography>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.loadingContainer}>
          <Typography variant="textLg">Loading...</Typography>
        </View>
      </SafeAreaView>
    );
  }

  // Get all combo images
  const comboImages = combo.comboFiles?.map(file => file.url).filter(Boolean) || [];
  // Fallback to combo item images if no combo files
  const fallbackImages = combo.comboItems?.map(item => item.fileUrl).filter(Boolean) || [];
  const allImages = comboImages.length > 0 ? comboImages : fallbackImages;
  
  const validity = combo.comboValidity?.[0];
  const discount = combo.comboPercent;
  const savings = combo.totalPrice - combo.comboPrice;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <BackIcon color={theme.colors.gray[800]} size={24} />
        </TouchableOpacity>
        <Typography variant="displayXs" style={styles.headerTitle}>
          {t('profile.comboDetails') || 'Combo Details'}
        </Typography>
        <View style={styles.headerSpacer} />
      </View>

      <Divider />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Combo Image and Basic Info */}
        <View style={styles.imageSection}>
          {allImages.length > 0 ? (
            <View style={styles.imageCarouselContainer}>
              <FlatList
                ref={flatListRef}
                data={allImages}
                renderItem={renderImageItem}
                keyExtractor={(item, index) => `combo-image-${index}`}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={handleScroll}
                scrollEventThrottle={16}
                getItemLayout={(data, index) => ({
                  length: screenWidth,
                  offset: screenWidth * index,
                  index,
                })}
                style={styles.imageCarousel}
              />
              {/* Pagination Indicators */}
              {allImages.length > 1 && (
                <View style={styles.paginationContainer}>
                  {allImages.map((_, index) => (
                    <View
                      key={index}
                      style={[
                        styles.paginationDot,
                        {
                          backgroundColor: index === currentImageIndex
                            ? theme.colors.primary[600]
                            : theme.colors.gray[300]
                        }
                      ]}
                    />
                  ))}
                </View>
              )}
              {/* Image Counter */}
              {allImages.length > 1 && (
                <View style={styles.imageCounter}>
                  <Typography variant="textXs" style={styles.imageCounterText}>
                    {currentImageIndex + 1} / {allImages.length}
                  </Typography>
                </View>
              )}
            </View>
          ) : (
            <View style={styles.placeholderImage}>
              <Typography variant="textSm" style={styles.placeholderText}>
                {t('products.noImage') || 'No Image'}
              </Typography>
            </View>
          )}
          <View style={styles.basicInfo}>
            <Typography variant="textXl" style={styles.comboName}>
              {combo.comboName}
            </Typography>
            <View style={styles.statusBadge}>
              <View style={[
                styles.statusDot,
                combo.isActive ? styles.activeDot : styles.inactiveDot
              ]} />
              <Typography variant="textXs" style={[
                styles.statusText,
                { color: combo.isActive ? theme.colors.success[700] : theme.colors.error[700] }
              ]}>
                {combo.isActive ? t('profile.activeCombo') : t('profile.inactiveCombo')}
              </Typography>
            </View>
          </View>
        </View>

        <Divider />

        {/* Price Information */}
        <View style={styles.section}>
          <Typography variant="textMd" style={styles.sectionTitle}>
            {t('profile.pricing') || 'Pricing'}
          </Typography>
          <View style={styles.priceRow}>
            <Typography variant="textSm" style={styles.priceLabel}>
              {t('profile.originalPrice')}:
            </Typography>
            <Typography variant="textSm" style={styles.originalPrice}>
              {formatPrice(combo.totalPrice)}
            </Typography>
          </View>
          <View style={styles.priceRow}>
            <Typography variant="textSm" style={styles.priceLabel}>
              {t('profile.comboPrice')}:
            </Typography>
            <Typography variant="textXl" style={styles.comboPrice}>
              {formatPrice(combo.comboPrice)}
            </Typography>
          </View>
          <View style={styles.priceRow}>
            <Typography variant="textSm" style={styles.priceLabel}>
              {t('profile.discount')}:
            </Typography>
            <Typography variant="textSm" style={styles.discount}>
              {discount}% {t('profile.off')}
            </Typography>
          </View>
          <View style={styles.priceRow}>
            <Typography variant="textSm" style={styles.priceLabel}>
              {t('profile.youSave')}:
            </Typography>
            <Typography variant="textSm" style={styles.savings}>
              {formatPrice(savings)}
            </Typography>
          </View>
        </View>

        <Divider />

        {/* Description */}
        {combo.description && (
          <>
            <View style={styles.section}>
              <Typography variant="textMd" style={styles.sectionTitle}>
                {t('profile.description') || 'Description'}
              </Typography>
              <Typography variant="textSm" style={styles.description}>
                {combo.description}
              </Typography>
            </View>
            <Divider />
          </>
        )}

        {/* Validity Period */}
        {validity && (
          <>
            <View style={styles.section}>
              <Typography variant="textMd" style={styles.sectionTitle}>
                {t('profile.validityPeriod') || 'Validity Period'}
              </Typography>
              <View style={styles.validityRow}>
                <Typography variant="textSm" style={styles.validityLabel}>
                  {t('profile.startDate')}:
                </Typography>
                <Typography variant="textSm" style={styles.validityValue}>
                  {formatDate(validity.startDate)}
                </Typography>
              </View>
              <View style={styles.validityRow}>
                <Typography variant="textSm" style={styles.validityLabel}>
                  {t('profile.endDate')}:
                </Typography>
                <Typography variant="textSm" style={styles.validityValue}>
                  {formatDate(validity.endDate)}
                </Typography>
              </View>
              <View style={styles.validityRow}>
                <Typography variant="textSm" style={styles.validityLabel}>
                  {t('profile.status')}:
                </Typography>
                <Typography variant="textSm" style={[
                  styles.validityValue,
                  { color: validity.isEnabled ? theme.colors.success[700] : theme.colors.error[700] }
                ]}>
                  {validity.isEnabled ? t('profile.enabled') : t('profile.disabled')}
                </Typography>
              </View>
            </View>
            <Divider />
          </>
        )}

        {/* Combo Items */}
        {combo.comboItems && combo.comboItems.length > 0 && (
          <View style={styles.section}>
            <Typography variant="textMd" style={styles.sectionTitle}>
              {t('profile.comboItems') || 'Combo Items'}
            </Typography>
            {combo.comboItems.flatMap((item: any, itemIndex: number) => {
              const variants = item.product?.variants || [];
              // If product has 2 or more variants, show each variant as separate product
              if (variants.length >= 2) {
                return variants.map((variant: any, variantIndex: number) => (
                  <View key={`${item.id}-${variant.id || variantIndex}`} style={styles.comboItem}>
                    <View style={styles.comboItemImageContainer}>
                      {variant.variantFiles?.[0]?.url || item.fileUrl ? (
                        <Image 
                          source={{ uri: variant.variantFiles?.[0]?.url || item.fileUrl }} 
                          style={styles.comboItemImage} 
                        />
                      ) : (
                        <View style={styles.comboItemPlaceholder}>
                          <Typography variant="textXs" style={styles.placeholderText}>
                            {t('products.noImage') || 'No Image'}
                          </Typography>
                        </View>
                      )}
                    </View>
                    <View style={styles.comboItemInfo}>
                      <Typography variant="textSm" style={styles.comboItemName}>
                        {item.product?.productName || t('profile.product')}
                      </Typography>
                      <Typography variant="textXs" style={styles.comboItemVariant}>
                        {t('profile.variant')}: {variant.variantName}
                      </Typography>
                      {variant.price && (
                        <Typography variant="textXs" style={styles.comboItemPrice}>
                          {t('profile.price')}: {formatPrice(variant.price)}
                        </Typography>
                      )}
                      {variant.stock !== undefined && (
                        <Typography variant="textXs" style={styles.comboItemStock}>
                          {t('profile.stock')}: {variant.stock} {t('products.qty')}
                        </Typography>
                      )}
                    </View>
                  </View>
                ));
              }
              // If product has 1 or no variants, show as single product
              return (
                <View key={item.id || itemIndex} style={styles.comboItem}>
                  <View style={styles.comboItemImageContainer}>
                    {item.fileUrl ? (
                      <Image source={{ uri: item.fileUrl }} style={styles.comboItemImage} />
                    ) : (
                      <View style={styles.comboItemPlaceholder}>
                        <Typography variant="textXs" style={styles.placeholderText}>
                          {t('products.noImage') || 'No Image'}
                        </Typography>
                      </View>
                    )}
                  </View>
                  <View style={styles.comboItemInfo}>
                    <Typography variant="textSm" style={styles.comboItemName}>
                      {item.product?.productName || t('profile.product')}
                    </Typography>
                    {variants[0] && (
                      <Typography variant="textXs" style={styles.comboItemVariant}>
                        {t('profile.variant')}: {variants[0].variantName}
                      </Typography>
                    )}
                    {variants[0]?.price && (
                      <Typography variant="textXs" style={styles.comboItemPrice}>
                        {t('profile.price')}: {formatPrice(variants[0].price)}
                      </Typography>
                    )}
                    {variants[0]?.stock !== undefined && (
                      <Typography variant="textXs" style={styles.comboItemStock}>
                        {t('profile.stock')}: {variants[0].stock} {t('products.qty')}
                      </Typography>
                    )}
                    {item.variantId && (
                      <Typography variant="textXs" style={styles.comboItemVariantId}>
                        {t('profile.variantId')}: {item.variantId}
                      </Typography>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Additional Info */}
        <View style={styles.section}>
          <Typography variant="textMd" style={styles.sectionTitle}>
            {t('profile.additionalInfo') || 'Additional Information'}
          </Typography>
          <View style={styles.infoRow}>
            <Typography variant="textSm" style={styles.infoLabel}>
              {t('profile.comboId')}:
            </Typography>
            <Typography variant="textSm" style={styles.infoValue}>
              {combo.id}
            </Typography>
          </View>
          <View style={styles.infoRow}>
            <Typography variant="textSm" style={styles.infoLabel}>
              {t('profile.createdAt')}:
            </Typography>
            <Typography variant="textSm" style={styles.infoValue}>
              {formatDate(combo.createdAt)}
            </Typography>
          </View>
          <View style={styles.infoRow}>
            <Typography variant="textSm" style={styles.infoLabel}>
              {t('profile.updatedAt')}:
            </Typography>
            <Typography variant="textSm" style={styles.infoValue}>
              {formatDate(combo.updatedAt)}
            </Typography>
          </View>
        </View>
      </ScrollView>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  imageSection: {
    padding: 0,
    alignItems: 'center',
    marginBottom: 16,
  },
  imageCarouselContainer: {
    width: '100%',
    height: 350,
    position: 'relative',
    marginBottom: 16,
  },
  imageCarousel: {
    width: '100%',
    height: '100%',
  },
  imageItemContainer: {
    width: screenWidth,
    height: 350,
    justifyContent: 'center',
    alignItems: 'center',
    padding:12
  },
  comboImage: {
    width: '100%',
    height: '100%',
    backgroundColor: theme.colors.gray[100],
  },
  paginationContainer: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  imageCounter: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  imageCounterText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  placeholderImage: {
    width: '100%',
    height: 350,
    backgroundColor: theme.colors.gray[200],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  placeholderText: {
    color: theme.colors.gray[500],
    fontSize: 12,
  },
  basicInfo: {
    width: '100%',
    alignItems: 'flex-start',
    paddingHorizontal:16
  },
  comboName: {
    color: theme.colors.gray[900],
    fontWeight: '700',
    marginBottom: 8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: theme.colors.gray[50],
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  activeDot: {
    backgroundColor: theme.colors.success[500],
  },
  inactiveDot: {
    backgroundColor: theme.colors.error[500],
  },
  statusText: {
    fontWeight: '500',
    fontSize: 12,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontWeight: '700',
    color: theme.colors.gray[900],
    marginBottom: 12,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  priceLabel: {
    color: theme.colors.gray[600],
  },
  originalPrice: {
    color: theme.colors.gray[500],
    textDecorationLine: 'line-through',
  },
  comboPrice: {
    color: theme.colors.primary[900],
    fontWeight: '700',
  },
  discount: {
    color: theme.colors.primary[600],
    fontWeight: '600',
  },
  savings: {
    color: theme.colors.success[700],
    fontWeight: '600',
  },
  description: {
    color: theme.colors.gray[700],
    lineHeight: 20,
  },
  validityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  validityLabel: {
    color: theme.colors.gray[600],
  },
  validityValue: {
    color: theme.colors.gray[900],
    fontWeight: '500',
  },
  comboItem: {
    flexDirection: 'row',
    marginBottom: 16,
    padding: 12,
    backgroundColor: theme.colors.gray[50],
    borderRadius: 8,
  },
  comboItemImageContainer: {
    marginRight: 12,
  },
  comboItemImage: {
    width: 60,
    height: 75,
    borderRadius: 8,
    backgroundColor: theme.colors.gray[100],
  },
  comboItemPlaceholder: {
    width: 60,
    height: 75,
    borderRadius: 8,
    backgroundColor: theme.colors.gray[200],
    justifyContent: 'center',
    alignItems: 'center',
  },
  comboItemInfo: {
    flex: 1,
  },
  comboItemName: {
    color: theme.colors.gray[900],
    fontWeight: '600',
    marginBottom: 4,
  },
  comboItemVariant: {
    color: theme.colors.gray[600],
    marginBottom: 2,
  },
  comboItemPrice: {
    color: theme.colors.gray[700],
    fontWeight: '500',
    marginBottom: 2,
  },
  comboItemVariantId: {
    color: theme.colors.gray[500],
    fontSize: 10,
  },
  comboItemStock: {
    color: theme.colors.gray[600],
    marginTop: 2,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoLabel: {
    color: theme.colors.gray[600],
  },
  infoValue: {
    color: theme.colors.gray[900],
    fontWeight: '500',
  },
});

export default ComboDetailScreen;


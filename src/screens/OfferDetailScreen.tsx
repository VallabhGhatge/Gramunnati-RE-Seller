import React, { useState, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Image, FlatList, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Divider } from 'react-native-paper';
import Typography from '../components/ui/Typography';
import BackIcon from '../assets/icons/BackIcon';
import { NavigationService } from '../utils/NavigationService';
import { useGetOfferQuery } from '../redux/apis/product.api';
import theme from '../theme';

const { width: screenWidth } = Dimensions.get('window');

const OfferDetailScreen = () => {
  const { t } = useTranslation();
  const route = useRoute<any>();
  const offerId = route.params?.offerId as number;
  const { data, isLoading } = useGetOfferQuery(offerId);
  const offer = data?.r?.data;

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
      <Image source={{ uri: item }} style={styles.offerImage} resizeMode="cover" />
    </View>
  );

  if (isLoading || !offer) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <BackIcon color={theme.colors.gray[800]} size={24} />
          </TouchableOpacity>
          <Typography variant="displayXs" style={styles.headerTitle}>
            {t('profile.offerDetails') || 'Offer Details'}
          </Typography>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.loadingContainer}>
          <Typography variant="textLg">Loading...</Typography>
        </View>
      </SafeAreaView>
    );
  }

  // Get all offer images - from offer files, variant files, or product files
  const offerImages = offer.files?.map(file => file.url).filter(Boolean) || [];
  const variantImages = offer.variant?.variantFiles?.map(file => file.url).filter(Boolean) || [];
  const allImages = offerImages.length > 0 ? offerImages : variantImages;
  
  const dateRange = offer.dateRanges?.[0];
  const discount = offer.discountValue;
  const savings = offer.originalPrice - offer.offerPrice;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <BackIcon color={theme.colors.gray[800]} size={24} />
        </TouchableOpacity>
        <Typography variant="displayXs" style={styles.headerTitle}>
          {t('profile.offerDetails') || 'Offer Details'}
        </Typography>
        <View style={styles.headerSpacer} />
      </View>

      <Divider />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Offer Image and Basic Info */}
        <View style={styles.imageSection}>
          {allImages.length > 0 ? (
            <View style={styles.imageCarouselContainer}>
              <FlatList
                ref={flatListRef}
                data={allImages}
                renderItem={renderImageItem}
                keyExtractor={(item, index) => `offer-image-${index}`}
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
            <Typography variant="textXl" style={styles.offerTitle}>
              {offer.product?.productName || t('profile.product')}
            </Typography>
            {offer.variant?.variantName && (
              <Typography variant="textSm" style={styles.variantName}>
                {offer.variant.variantName}
              </Typography>
            )}
            <View style={styles.statusBadge}>
              <View style={[
                styles.statusDot,
                offer.isActive ? styles.activeDot : styles.inactiveDot
              ]} />
              <Typography variant="textXs" style={[
                styles.statusText,
                { color: offer.isActive ? theme.colors.success[700] : theme.colors.error[700] }
              ]}>
                {offer.isActive ? t('profile.activeOffer') : t('profile.inactiveOffer')}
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
              {formatPrice(offer.originalPrice)}
            </Typography>
          </View>
          <View style={styles.priceRow}>
            <Typography variant="textSm" style={styles.priceLabel}>
              {t('profile.offerPrice')}:
            </Typography>
            <Typography variant="textXl" style={styles.offerPrice}>
              {formatPrice(offer.offerPrice)}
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
          {offer.discountType && (
            <View style={styles.priceRow}>
              <Typography variant="textSm" style={styles.priceLabel}>
                {t('profile.discountType')}:
              </Typography>
              <Typography variant="textSm" style={styles.discountType}>
                {offer.discountType}
              </Typography>
            </View>
          )}
        </View>

        <Divider />

        {/* Product Information */}
        <View style={styles.section}>
          <Typography variant="textMd" style={styles.sectionTitle}>
            {t('profile.productInfo') || 'Product Information'}
          </Typography>
          <View style={styles.infoRow}>
            <Typography variant="textSm" style={styles.infoLabel}>
              {t('profile.productName')}:
            </Typography>
            <Typography variant="textSm" style={styles.infoValue}>
              {offer.product?.productName || '-'}
            </Typography>
          </View>
          {offer.variant?.variantName && (
            <View style={styles.infoRow}>
              <Typography variant="textSm" style={styles.infoLabel}>
                {t('profile.variant')}:
              </Typography>
              <Typography variant="textSm" style={styles.infoValue}>
                {offer.variant.variantName}
              </Typography>
            </View>
          )}
          {offer.product?.category && (
            <View style={styles.infoRow}>
              <Typography variant="textSm" style={styles.infoLabel}>
                {t('profile.category')}:
              </Typography>
              <Typography variant="textSm" style={styles.infoValue}>
                {offer.product.category}
              </Typography>
            </View>
          )}
        </View>

        <Divider />

        {/* Validity Period */}
        {dateRange && (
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
                  {formatDate(dateRange.startAt)}
                </Typography>
              </View>
              <View style={styles.validityRow}>
                <Typography variant="textSm" style={styles.validityLabel}>
                  {t('profile.endDate')}:
                </Typography>
                <Typography variant="textSm" style={styles.validityValue}>
                  {formatDate(dateRange.endAt)}
                </Typography>
              </View>
              <View style={styles.validityRow}>
                <Typography variant="textSm" style={styles.validityLabel}>
                  {t('profile.status')}:
                </Typography>
                <Typography variant="textSm" style={[
                  styles.validityValue,
                  { color: dateRange.isEnabled ? theme.colors.success[700] : theme.colors.error[700] }
                ]}>
                  {dateRange.isEnabled ? t('profile.enabled') : t('profile.disabled')}
                </Typography>
              </View>
            </View>
            <Divider />
          </>
        )}

        {/* Usage Limits */}
        <View style={styles.section}>
          <Typography variant="textMd" style={styles.sectionTitle}>
            {t('profile.usageLimits') || 'Usage Limits'}
          </Typography>
          <View style={styles.infoRow}>
            <Typography variant="textSm" style={styles.infoLabel}>
              {t('profile.maxUsageLimit')}:
            </Typography>
            <Typography variant="textSm" style={styles.infoValue}>
              {offer.maxUsageLimit || t('profile.unlimited')}
            </Typography>
          </View>
          <View style={styles.infoRow}>
            <Typography variant="textSm" style={styles.infoLabel}>
              {t('profile.perUserLimit')}:
            </Typography>
            <Typography variant="textSm" style={styles.infoValue}>
              {offer.perUserLimit || t('profile.unlimited')}
            </Typography>
          </View>
          <View style={styles.infoRow}>
            <Typography variant="textSm" style={styles.infoLabel}>
              {t('profile.usageCount')}:
            </Typography>
            <Typography variant="textSm" style={styles.infoValue}>
              {offer.usageCount || 0}
            </Typography>
          </View>
        </View>

        <Divider />

        {/* Additional Info */}
        <View style={styles.section}>
          <Typography variant="textMd" style={styles.sectionTitle}>
            {t('profile.additionalInfo') || 'Additional Information'}
          </Typography>
          <View style={styles.infoRow}>
            <Typography variant="textSm" style={styles.infoLabel}>
              {t('profile.offerId')}:
            </Typography>
            <Typography variant="textSm" style={styles.infoValue}>
              {offer.offerId}
            </Typography>
          </View>
          <View style={styles.infoRow}>
            <Typography variant="textSm" style={styles.infoLabel}>
              {t('profile.createdAt')}:
            </Typography>
            <Typography variant="textSm" style={styles.infoValue}>
              {formatDate(offer.createdAt)}
            </Typography>
          </View>
          <View style={styles.infoRow}>
            <Typography variant="textSm" style={styles.infoLabel}>
              {t('profile.updatedAt')}:
            </Typography>
            <Typography variant="textSm" style={styles.infoValue}>
              {formatDate(offer.updatedAt)}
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
    padding: 12,
  },
  offerImage: {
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
    paddingHorizontal: 16,
  },
  offerTitle: {
    color: theme.colors.gray[900],
    fontWeight: '700',
    marginBottom: 8,
  },
  variantName: {
    color: theme.colors.gray[600],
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
  offerPrice: {
    color: theme.colors.primary[900],
    fontWeight: '700',
  },
  discount: {
    color: theme.colors.primary[600],
    fontWeight: '600',
  },
  discountType: {
    color: theme.colors.gray[700],
    fontWeight: '500',
  },
  savings: {
    color: theme.colors.success[700],
    fontWeight: '600',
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

export default OfferDetailScreen;


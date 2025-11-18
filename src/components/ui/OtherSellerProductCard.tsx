import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import Typography from './Typography';
import theme from '../../theme';
import { useTranslation } from 'react-i18next';
import Button from './Button';

interface OtherSellerProductCardProps {
  title: string;
  sellerName: string;
  priceRange: string;
  totalVariants: number;
  image?: string;
  onCopyListing: () => void;
  onImagePress?: () => void;
}

const OtherSellerProductCard: React.FC<OtherSellerProductCardProps> = ({
  title,
  sellerName,
  priceRange,
  totalVariants,
  image,
  onCopyListing,
  onImagePress,
}) => {
  const { t } = useTranslation();

  return (
    <View style={styles.card}>
      {/* Left Section - Product Image */}
      <TouchableOpacity
        style={styles.imageContainer}
        onPress={onImagePress}
        activeOpacity={0.8}
        disabled={!image}
      >
        {image ? (
          <Image source={{ uri: image }} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={styles.placeholderImage}>
            <Typography variant="textSm" style={styles.placeholderText}>
              {t('products.noImage')}
            </Typography>
          </View>
        )}
      </TouchableOpacity>

      {/* Right Section - Product Details */}
      <View style={styles.content}>
        <Typography variant="textSm" style={styles.title} numberOfLines={2}>
          {title}
        </Typography>
        
        <Typography variant="textXs" style={styles.sellerInfo}>
          {t('products.listedBy')} {sellerName}
        </Typography>
        
        <Typography variant="textSm" style={styles.priceRange}>
          {priceRange}
        </Typography>
        
        <Typography variant="textSm" style={styles.variantsInfo}>
          {totalVariants} {totalVariants !== 1 ? t('products.variants') : t('products.variant')}
        </Typography>

        {/* <TouchableOpacity style={styles.copyButton} onPress={onCopyListing}>
          <Typography variant="textSm" style={styles.copyButtonText}>
            Copy Listing
          </Typography>
        </TouchableOpacity> */}
        <Button variant='secondary' onPress={onCopyListing} title={t('products.copyListing')} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor:  theme.colors.gray[50],
    borderRadius: 12,
    marginBottom: 16,
    padding: 12,
    flexDirection: 'row',
    borderColor:theme.colors.gray[200],
    borderWidth:1
  },
  imageContainer: {
    width: 100,
    height: 160,
    borderRadius: 8,
    backgroundColor: theme.colors.gray[200],
    marginRight: 12,
    overflow: 'hidden',
    padding:10
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit:'contain'
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#E9ECEF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: '#6C757D',
    fontSize: 10,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
  },
  title: {
    color: '#212529',
    fontWeight: '700',
    marginBottom: 4,
    lineHeight: 20,
  },
  sellerInfo: {
    color: '#6C757D',
    marginBottom: 8,
    fontWeight:400
  },
  priceRange: {
    color: '#212529',
    fontWeight: '700',
    marginBottom: 4,
  },
  variantsInfo: {
    color: '#6C757D',
    marginBottom: 12,
  },
  copyButton: {
    backgroundColor: '#D4EDDA',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  copyButtonText: {
    color: '#155724',
    fontWeight: '600',
    fontSize: 12,
  },
});

export default OtherSellerProductCard;

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import Typography from './Typography';
import theme from '../../theme';
import { useTranslation } from 'react-i18next';

interface OtherSellerProductCardProps {
  title: string;
  subtitle?: string;
  price: string;
  quantity: number;
  image?: string;
  onCopyListing: () => void;
}

const OtherSellerProductCard: React.FC<OtherSellerProductCardProps> = ({
  title,
  subtitle,
  price,
  quantity,
  image,
  onCopyListing,
}) => {
  const { t } = useTranslation();

  return (
    <View style={styles.card}>
      <View style={styles.imageContainer}>
        {image ? (
          <Image source={{ uri: image }} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={styles.placeholderImage}>
            <Typography variant="textSm" style={styles.placeholderText}>
              {t('products.noImage')}
            </Typography>
          </View>
        )}
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          <Typography variant="textMd" style={styles.title} numberOfLines={2}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="textSm" style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Typography>
          )}
        </View>

        <View style={styles.details}>
          <View style={styles.priceContainer}>
            <Typography variant="textLg" style={styles.price}>
              ₹{price}
            </Typography>
          </View>

          <View style={styles.stockContainer}>
            <Typography variant="textSm" style={styles.stockLabel}>
              {t('products.stock')}:
            </Typography>
            <Typography variant="textSm" style={styles.stockValue}>
              {quantity}
            </Typography>
          </View>
        </View>

        <TouchableOpacity style={styles.copyButton} onPress={onCopyListing}>
          <Typography variant="textSm" style={styles.copyButtonText}>
            {t('products.copyListing')}
          </Typography>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  imageContainer: {
    width: '100%',
    height: 120,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: theme.colors.gray[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: theme.colors.gray[500],
  },
  content: {
    padding: 16,
  },
  header: {
    marginBottom: 12,
  },
  title: {
    color: theme.colors.gray[900],
    fontWeight: '600',
    marginBottom: 4,
  },
  subtitle: {
    color: theme.colors.gray[600],
  },
  details: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  priceContainer: {
    flex: 1,
  },
  price: {
    color: theme.colors.primary[600],
    fontWeight: '700',
  },
  stockContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stockLabel: {
    color: theme.colors.gray[600],
    marginRight: 4,
  },
  stockValue: {
    color: theme.colors.gray[900],
    fontWeight: '500',
  },
  copyButton: {
    backgroundColor: theme.colors.primary[600],
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  copyButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

export default OtherSellerProductCard;

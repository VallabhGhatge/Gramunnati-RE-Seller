import React from 'react';
import { View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useTranslation } from 'react-i18next';
import Typography from './Typography';
import theme from '../../theme';
import EditIcon from '../icons/EditIcon';
import TrashIcon from '../icons/TrashIcon';
import { ProductStatusEnum } from '../../enums/ProductStatus.enum';

interface ProductCardProps {
  title: string;
  subtitle?: string;
  price?: string;
  originalPrice?:any;
  priceRange?: {
    min: number;
    max: number;
  };
  quantity?: number;
  image?: string;
  badge?: {
    text: string;
    color?: string;
  };
  onEdit?: () => void;
  onDelete?: () => void;
  showActions?: boolean;
  isActive?: boolean;
  onToggleStatus?: () => void;
  style?: any;
  status?: any;
  discount?: string;
  showProducts?: boolean;
  products?: Array<{
    name: string;
    quantity: string;
  }>;
  onImagePress?: () => void;
  onPress?: () => void;
}

const ProductCard: React.FC<ProductCardProps> = ({
  status,
  title,
  subtitle,
  price,
  originalPrice,
  priceRange,
  quantity,
  image,
  badge,
  onEdit,
  onDelete,
  showActions = true,
  isActive = false,
  onToggleStatus,
  style,
  discount,
  showProducts = false,
  products = [],
  onImagePress,
  onPress,
}) => {
  const { t } = useTranslation();
  const formatPrice = (amount: number) => {
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  const renderPrice = () => {

    if (price || originalPrice) {
      return (
        <View style={styles.priceContainer}>
          <Typography variant="textSm" style={styles.price}>
            ₹{price}
          </Typography>
          {discount && (
            <Typography variant="textSm" style={styles.discount}>
              | {discount}
            </Typography>
          )}
          {originalPrice && (
            <Typography variant="textSm" style={styles.originalPrice}>
              ₹{originalPrice}
            </Typography>
          )}
        </View>
      );
    }

    if (priceRange) {
      return (
        <Typography variant="textMd" style={styles.price}>
          {formatPrice(priceRange.min)} – {formatPrice(priceRange.max)}
        </Typography>
      );
    }

    return null;
  };

  const renderProductsList = () => {
    if (!showProducts || products.length === 0) return null;

    return (
      <View style={styles.productsList}>
        {products.map((product, index) => (
          <View key={index} style={styles.productItem}>
            <Typography variant="textXs" style={styles.productName}>
              {product.name}
            </Typography>
            <Typography variant="textXs" style={styles.productQuantity}>
              {product.quantity}
            </Typography>
          </View>
        ))}
      </View>
    );
  };

  const CardWrapper = onPress ? TouchableOpacity : View;
  const cardProps = onPress ? { onPress, activeOpacity: 0.7 } : {};

  return (
    <CardWrapper style={[styles.container, style]} {...cardProps}>
      {/* Product Image Section */}
      <View style={styles.imageContainer}>
        {image ? (
          <TouchableOpacity 
            onPress={onImagePress}
            activeOpacity={0.8}
            disabled={!onImagePress}
          >
            <Image source={{ uri: image }} style={styles.productImage} />
          </TouchableOpacity>
        ) : (
          <View style={styles.placeholderImage}>
            <Typography variant="textSm" style={styles.placeholderText}>
              {t('products.noImage')}
            </Typography>
          </View>
        )}
      </View>

      {/* Product Information Section */}
      <View style={styles.infoContainer}>
        {/* Stock Indicator */}
        {quantity !== undefined && (status === ProductStatusEnum.ACCEPTED) && (
          <View style={[
            styles.stockIndicator,
            quantity > 0 ? styles.inStockIndicator : styles.outOfStockIndicator
          ]}>
            <View style={[
              styles.stockDot,
              quantity > 0 ? styles.inStockDot : styles.outOfStockDot
            ]} />
            <Typography variant="textXs" style={[styles.stockText, { color: quantity > 0 ? theme.colors.success[700] : theme.colors.error[700], }]} >
              {quantity > 0 ? t('products.inStock') : t('products.outOfStock')}
            </Typography>
          </View>
        )}
        {badge != undefined && (badge.text === "Active Offer" || badge.text === "Inactive Offer") &&
          <View style={[
            styles.stockIndicator,
            badge.text === "Active Offer" ? styles.inStockIndicator : styles.outOfStockIndicator
          ]}>
            <View style={[
              styles.stockDot,
              badge.text === "Active Offer" ? styles.inStockDot : styles.outOfStockDot
            ]} />
            <Typography variant="textXs" style={[styles.stockText, { color: badge.color }]} >
              {badge.text === "Active Offer" ? t('products.activeOffer') : t('products.inactiveOffer')}
            </Typography>
          </View>
        }
        {
          status === ProductStatusEnum.PENDING &&
          <View style={[
            styles.stockIndicator,
            styles.outOfStockIndicator
          ]}>
            <View style={[
              styles.stockDot,
              styles.outOfStockDot
            ]} />
            <Typography variant="textXs" style={[styles.stockText, { color: theme.colors.warning[700], }]} >
              {t('products.onHold')}
            </Typography>
          </View>
        }

        {
          status === ProductStatusEnum.REJECTED &&
          <View style={[
            styles.stockIndicator,
            styles.outOfStockIndicator
          ]}>
            <View style={[
              styles.stockDot,
              styles.outOfStockDot
            ]} />
            <Typography variant="textXs" style={[styles.stockText, { color: theme.colors.error[700], }]} >
              {t('products.rejected')}
            </Typography>
          </View>
        }

        <Typography variant="textSm" style={styles.title}>
          {title}
        </Typography>

        {subtitle && (
          <Typography variant="textXs" style={styles.quantity}>
            {subtitle}
          </Typography>
        )}

        {quantity && (
          <Typography variant="textXs" style={styles.quantity}>
            {quantity} {t('products.qty')}
          </Typography>
        )}

        <View style={{ paddingTop: 2 }}>
          {renderPrice()}
        </View>

        {/* Products List for Combos */}
        {renderProductsList()}
      </View>

      {/* Action Buttons Section */}
      {showActions && (
        <View style={styles.rightContainer}>
          <View style={styles.actionsContainer}>
            {onEdit && (
              <TouchableOpacity style={styles.actionButton} onPress={onEdit}>
                <EditIcon size={20} color="#000000" />
              </TouchableOpacity>
            )}

            {onDelete && (
              <TouchableOpacity style={styles.actionButton} onPress={onDelete}>
                <TrashIcon size={20} color="#000000" />
              </TouchableOpacity>
            )}
          </View>

          {/* Spacer to push activate/deactivate button to bottom */}
          <View style={styles.spacer} />

          {/* Activate/Deactivate Button */}
          {onToggleStatus && status != ProductStatusEnum.REJECTED && (
            <TouchableOpacity
              style={[
                styles.toggleButton,
                isActive ? styles.deactivateButton : styles.activateButton
              ]}
              onPress={onToggleStatus}
            >
              <Typography
                variant="textXs"
                style={[
                  styles.toggleButtonText,
                  isActive ? styles.deactivateButtonText : styles.activateButtonText
                ]}
              >
                {isActive ? t('products.deactivate') : t('products.activate')}
              </Typography>
            </TouchableOpacity>
          )}
        </View>
      )}
    </CardWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: theme.colors.gray[50],
    borderRadius: 12,
    padding: 12,
    marginVertical: 8,
    alignItems: 'flex-start',
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: theme.colors.gray[200]
  },
  imageContainer: {
    position: 'relative',
    marginRight: 12,
    padding: 10
  },
  productImage: {
    width: 80,
    height: 100,
    borderRadius: 8,
    backgroundColor: theme.colors.gray[100],
    objectFit: 'contain',

  },
  placeholderImage: {
    width: 80,
    height: 100,
    borderRadius: 8,
    backgroundColor: theme.colors.gray[200],
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: theme.colors.gray[500],
    fontWeight:400,
    fontSize:10,
    padding:8,
    textAlign:'center'
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 10,
  },
  infoContainer: {
    flex: 1,
    gap: 4
  },
  title: {
    color: theme.colors.gray[900],
    fontWeight: '700',
    marginBottom: 2,
  },
  subtitle: {
    color: theme.colors.gray[600],
    fontWeight: '500',
    marginBottom: 2,
  },
  quantity: {
    color: theme.colors.gray[600],
    fontWeight: '500',
    marginBottom: 4,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  price: {
    color: theme.colors.primary[900],
    fontWeight: '600',
  },
  originalPrice: {
    color: theme.colors.gray[500],
    fontWeight: '500',
    textDecorationLine: 'line-through',
  },
  rightContainer: {
    flexDirection: 'column',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    gap: 8,
  },
  actionsContainer: {
    gap: 8,
    alignItems: 'flex-start',
    flexDirection: 'row'
  },
  actionButton: {
    padding: 2,
    borderRadius: 6
  },
  spacer: {
    flex: 1,
  },
  toggleButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    minWidth: 80,
    alignItems: 'center',
  },
  activateButton: {
    borderColor: theme.colors.success[300],
  },
  deactivateButton: {
    borderColor: theme.colors.error[300],
  },
  toggleButtonText: {
    fontWeight: '600',
    fontSize: 12,
  },
  activateButtonText: {
    color: theme.colors.success[700],
  },
  deactivateButtonText: {
    color: theme.colors.error[700],
  },
  stockIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 2,
    alignSelf: 'flex-start',
  },
  inStockIndicator: {
    backgroundColor: theme.colors.success[50],
  },
  outOfStockIndicator: {
    backgroundColor: theme.colors.error[50],
  },
  stockDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  inStockDot: {
    backgroundColor: theme.colors.success[500],
  },
  outOfStockDot: {
    backgroundColor: '#EF4444',
  },
  stockText: {
    fontWeight: '500',
  },
  discount: {
    color: theme.colors.primary[600],
    fontWeight: '600',
  },
  productsList: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[200],
  },
  productItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  productName: {
    color: theme.colors.gray[500],
    fontWeight:400,
    flex: 1,
  },
  productQuantity: {
    color: theme.colors.gray[500],
    fontWeight:400,
  },
});

export default ProductCard; 
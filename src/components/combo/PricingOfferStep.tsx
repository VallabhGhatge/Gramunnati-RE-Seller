import React, { useEffect } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import Typography from '../ui/Typography';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { ComboFormData } from '../../screens/CreateComboScreen';
import theme from '../../theme';
import { ScrollView } from 'react-native-gesture-handler';

interface PricingOfferStepProps {
  formData: ComboFormData;
  updateFormData: (updates: Partial<ComboFormData>) => void;
  onNext: () => void;
  onPrevious: () => void;
}

const PricingOfferStep: React.FC<PricingOfferStepProps> = ({
  formData,
  updateFormData,
  onNext,
  onPrevious,
}) => {
  // Calculate total original price from selected products
  useEffect(() => {
    const totalPrice = formData.selectedProducts.reduce((sum, product) => {
      return sum + parseFloat(product.variant.price.toString());
    }, 0);
    updateFormData({ totalOriginalPrice: totalPrice });
  }, [formData.selectedProducts, updateFormData]);

  // Auto-calculate combo price when discount changes
  useEffect(() => {
    if (formData.totalOriginalPrice > 0 && formData.comboPercent > 0) {
      const discountAmount = (formData.totalOriginalPrice * formData.comboPercent) / 100;
      const calculatedPrice = formData.totalOriginalPrice - discountAmount;
      updateFormData({ comboPrice: calculatedPrice });
    }
  }, [formData.totalOriginalPrice, formData.comboPercent, updateFormData]);

  const handleNext = () => {
    if (formData.comboPercent <= 0 || formData.comboPercent > 100) {
      Alert.alert('Error', 'Discount must be between 1% and 100%');
      return;
    }
    if (formData.comboPrice <= 0) {
      Alert.alert('Error', 'Combo price must be greater than 0');
      return;
    }
    onNext();
  };

  const formatPrice = (price: number) => {
    return `₹${price.toLocaleString()}`;
  };

  const savings = formData.totalOriginalPrice - formData.comboPrice;

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Total Original Price */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            Total original price
          </Typography>
          <View style={[styles.input, styles.disabledInput]}>
            <Typography variant="textMd" style={styles.disabledInputText}>
              {formatPrice(formData.totalOriginalPrice)}
            </Typography>
          </View>
        </View>

        {/* Discount Input */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            Discount Percentage
          </Typography>
          <Input
            value={formData.comboPercent > 0 ? formData.comboPercent.toString() : ''}
            onChangeText={(text) => {
              const percent = parseFloat(text) || 0;
              updateFormData({ comboPercent: percent });
            }}
            placeholder="Enter discount percentage (e.g., 25)"
            keyboardType="numeric"
            style={styles.input}
          />
        </View>

        {/* Combo Price */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            Combo price
          </Typography>
          <Input
            value={formData.comboPercent > 0 ? `${formatPrice(formData.comboPrice)} or ${formData.comboPercent}% Discount` : ''}
            onChangeText={(text) => {
              // Extract percentage from text if user types manually
              const percentMatch = text.match(/(\d+)%/);
              if (percentMatch) {
                const percent = parseInt(percentMatch[1]);
                updateFormData({ comboPercent: percent });
              }
            }}
            placeholder="₹1,000 or 25% Discount"
            keyboardType="numeric"
            style={styles.input}
          />
        </View>

        {/* You Save */}
        {formData.comboPercent > 0 && savings > 0 && (
          <View style={styles.inputContainer}>
            <View style={styles.savingsContainer}>
              <Typography variant="textSm" style={styles.savingsLabel}>
                You saved
              </Typography>
              <Typography variant="textMd" style={styles.savingsAmount}>
                {formatPrice(savings)}
              </Typography>
            </View>
          </View>
        )}



        {/* Price Breakdown */}
        {/* <View style={styles.priceBreakdown}>
          <View style={styles.priceRow}>
            <Typography variant="textSm" style={styles.priceLabel}>
              Original Price:
            </Typography>
            <Typography variant="textSm" style={styles.priceValue}>
              {formatPrice(formData.totalOriginalPrice)}
            </Typography>
          </View>
          <View style={styles.priceRow}>
            <Typography variant="textSm" style={styles.priceLabel}>
              Discount ({formData.comboPercent}%):
            </Typography>
            <Typography variant="textSm" style={[styles.priceValue, styles.discountValue]}>
              -{formatPrice(savings)}
            </Typography>
          </View>
          <View style={[styles.priceRow, styles.finalPriceRow]}>
            <Typography variant="textMd" style={styles.finalPriceLabel}>
              Combo Price:
            </Typography>
            <Typography variant="textMd" style={styles.finalPriceValue}>
              {formatPrice(formData.comboPrice)}
            </Typography>
          </View>
        </View> */}
      </ScrollView>

      {/* Navigation Buttons - Fixed at bottom */}
      <View style={styles.buttonContainer}>
        <View style={styles.buttonRow}>
          <Button
            title="Cancel"
            onPress={() => { }}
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
            disabled={formData.comboPercent <= 0 || formData.comboPrice <= 0}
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
  inputContainer: {
    marginBottom: 24,
  },
  label: {
    color: theme.colors.gray[800],
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  disabledInput: {
    backgroundColor: theme.colors.gray[50],
    borderColor: theme.colors.gray[200],
  },
  disabledInputText: {
    color: theme.colors.gray[600],
  },
  priceBreakdown: {
    backgroundColor: theme.colors.gray[50],
    borderRadius: 8,
    padding: 16,
    marginBottom: 24,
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
  priceValue: {
    color: theme.colors.gray[800],
    fontWeight: '500',
  },
  discountValue: {
    color: theme.colors.error[600],
  },
  finalPriceRow: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[200],
    paddingTop: 12,
    marginTop: 8,
    marginBottom: 0,
  },
  finalPriceLabel: {
    color: theme.colors.gray[800],
    fontWeight: '600',
  },
  finalPriceValue: {
    color: theme.colors.primary[600],
    fontWeight: '600',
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
  savingsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme.colors.success[50],
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.success[200],
  },
  savingsLabel: {
    color: theme.colors.gray[700],
    fontWeight: '500',
  },
  savingsAmount: {
    color: theme.colors.success[700],
    fontWeight: '700',
  },
});

export default PricingOfferStep;

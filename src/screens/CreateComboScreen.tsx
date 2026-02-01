import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import Typography from '../components/ui/Typography';
import BackIcon from '../assets/icons/BackIcon';
import theme from '../theme';
import ComboDetailsStep from '../components/combo/ComboDetailsStep';
import AddProductsStep from '../components/combo/AddProductsStep';
import PricingOfferStep from '../components/combo/PricingOfferStep';
import ComboValidityStep from '../components/combo/ComboValidityStep';
import { useCreateComboMutation } from '../redux/apis/product.api';

export interface ComboFormData {
  // Step 1: Combo Details
  comboName: string;
  description: string;
  comboImages?: any[] | null;

  // Step 2: Products
  selectedProducts: Array<{
    productId: number;
    variantId: number;
    product: any;
    variant: any;
  }>;

  // Step 3: Pricing
  totalOriginalPrice: number;
  comboPercent: number;
  comboPrice: number;

  // Step 4: Validity
  startDate: Date | null;
  startTime: Date | null;
  endDate: Date | null;
  endTime: Date | null;
  isEnabled: boolean;
}

const CreateComboScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [createCombo, { isLoading }] = useCreateComboMutation();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<ComboFormData>({
    comboName: '',
    description: '',
    comboImages: null,
    selectedProducts: [],
    totalOriginalPrice: 0,
    comboPercent: 0,
    comboPrice: 0,
    startDate: null,
    startTime: null,
    endDate: null,
    endTime: null,
    isEnabled: true,
  });

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      navigation.goBack();
    }
  };

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleFinish = async () => {
    try {
      if (!formData.comboName.trim()) {
        Alert.alert(t('profile.error'), t('profile.pleaseEnterComboName'));
        return;
      }
      if (!formData.description.trim()) {
        Alert.alert(t('profile.error'), t('profile.pleaseEnterComboDescription'));
        return;
      }
      if (formData.selectedProducts.length === 0) {
        Alert.alert(t('profile.error'), t('profile.pleaseSelectAtLeastOneProduct'));
        return;
      }
      if (formData.comboPercent <= 0) {
        Alert.alert(t('profile.error'), t('profile.pleaseEnterValidDiscountPercentage'));
        return;
      }

      // Get unique product IDs (in case multiple variants of same product are selected)
      const uniqueProductIds = [...new Set(formData.selectedProducts.map(p => p.productId))];
      const productIds = uniqueProductIds.map(id => id.toString()).join(',');
      const variantIds = formData.selectedProducts.map(p => p.variantId.toString()).join(',');

      let validity = [];
      if (formData.startDate && formData.startTime && formData.endDate && formData.endTime) {
        const startDateTime = new Date(formData.startDate);
        startDateTime.setHours(formData.startTime.getHours(), formData.startTime.getMinutes(), 0, 0);
        
        const endDateTime = new Date(formData.endDate);
        endDateTime.setHours(formData.endTime.getHours(), formData.endTime.getMinutes(), 59, 999);

        validity = [{
          startDate: startDateTime.toISOString(),
          endDate: endDateTime.toISOString(),
          isEnabled: formData.isEnabled,
        }];
      }

      const comboData = {
        productIds,
        variantIds,
        offerPrice: formData.comboPrice,
        validity,
        comboPercent: formData.comboPercent,
        comboName: formData.comboName,
        comboPrice: formData.comboPrice,
        description: formData.description,
        files: formData.comboImages && formData.comboImages.length > 0 ? formData.comboImages : [],
      };

      await createCombo(comboData).unwrap();

      Alert.alert(
        t('profile.success'),
        t('profile.comboCreatedSuccessfully'),
        [
          {
            text: 'Done',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error: any) {
      console.error('Error creating combo:', error);
      Alert.alert(t('profile.error'), t('profile.failedToCreateCombo'));
    }
  };

  const updateFormData = (updates: Partial<ComboFormData>) => {
    setFormData(prev => ({ ...prev, ...updates }));
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <ComboDetailsStep
            formData={formData}
            updateFormData={updateFormData}
            onNext={handleNext}
          />
        );
      case 2:
        return (
          <AddProductsStep
            formData={formData}
            updateFormData={updateFormData}
            onNext={handleNext}
            onPrevious={() => setCurrentStep(1)}
          />
        );
      case 3:
        return (
          <PricingOfferStep
            formData={formData}
            updateFormData={updateFormData}
            onNext={handleNext}
            onPrevious={() => setCurrentStep(2)}
          />
        );
      case 4:
        return (
          <ComboValidityStep
            formData={formData}
            updateFormData={updateFormData}
            onFinish={handleFinish}
            onPrevious={() => setCurrentStep(3)}
            isLoading={isLoading}
          />
        );
      default:
        return null;
    }
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 1:
        return t('profile.newCombo');
      case 2:
        return t('profile.addProducts');
      case 3:
        return t('profile.pricingOffer');
      case 4:
        return t('profile.comboValidity');
      default:
        return t('profile.createNewComboTitle');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={{display:'flex', flexDirection:'row',alignItems:'center'}}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <BackIcon color={theme.colors.gray[800]} size={24} />
          </TouchableOpacity>
          <Typography variant="displayXs" style={styles.headerTitle}>
            {getStepTitle()}
          </Typography>
        </View>
       
        <View style={styles.stepIndicator}>
          <Typography variant="textSm" style={styles.stepText}>
            {t('profile.step')} {currentStep.toString().padStart(2, '0')}/04
          </Typography>
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBar}>
        <View 
          style={[
            styles.progressFill, 
            { width: `${(currentStep / 4) * 100}%` }
          ]} 
        />
      </View>

      {/* Step Content */}
      {renderStepContent()}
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
    justifyContent: 'space-between',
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
    textAlign: 'center',
    marginLeft:12
  },
  stepIndicator: {
    backgroundColor: theme.colors.gray[100],
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  stepText: {
    color: theme.colors.gray[600],
    fontWeight: '500',
  },
  progressBar: {
    height: 4,
    backgroundColor: theme.colors.gray[100],
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.primary[600],
  },
});

export default CreateComboScreen;

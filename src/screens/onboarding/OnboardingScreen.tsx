import React, { useState } from 'react';
import { StyleSheet, View, ActivityIndicator, TouchableWithoutFeedback, Keyboard } from 'react-native';
import { useTranslation } from 'react-i18next';
import Typography from '../../components/ui/Typography';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OnboardingStepResponse } from '../../types/onboarding';
import ProfileForm from '../../components/onboarding/ProfileForm';
import CategoriesForm from '../../components/onboarding/CategoriesForm';
import {
  useGetCurrentStepQuery,
} from '../../redux/apis/onboarding.api';
import theme from '../../theme';
import Logo1 from '../../assets/icons/Logo1';
import ProductBusinessInfoForm from '../../components/onboarding/ProductBusinessInfoForm';
import ProductShopDetailForm from '../../components/onboarding/ProductShopDetailForm';
import BankDetailForm from '../../components/onboarding/BankDetailForm';
import ProductShopTiming from '../../components/onboarding/ProductShopTiming';
import Pending from '../../components/onboarding/Pending';
import SellerCredForm from '../../components/onboarding/SellerCredForm';
import SellerAboutForm from '../../components/onboarding/SellerAboutForm';

const OnboardingScreen: React.FC = () => {
  const { t } = useTranslation();
  const { data: stepData, isLoading, error, refetch } = useGetCurrentStepQuery();
  const [refillStep, setRefillStep] = useState<number | null>(null);
  
  const handleNavigateToStep = (step: number) => {
    setRefillStep(step);
    // Refetch to get latest data
    refetch();
  };

  const handleStepComplete = () => {
    setRefillStep(null);
    // Refetch to get updated status
    refetch();
  };

  const renderStep = () => {
    if (!stepData) return null;

    const currentStep = stepData.r.data.currentStep;
    const sellerType = stepData.r.data.sellerType;
    const status = stepData.r.data.status;
    const rejectedSteps = stepData.r.data.rejectedSteps || [];
    const remarks = stepData.r.data.remarks;

    // If we're in refill mode and status is ON_HOLD, show the refill step
    // Otherwise, if status is ON_HOLD and we're at step 6, show Pending
    const stepToRender = (refillStep !== null && status === 'ON_HOLD') ? refillStep : currentStep;

    // Get rejection reason for current step if in refill mode
    const currentStepRejection = refillStep !== null 
      ? rejectedSteps.find(rs => rs.step === refillStep)
      : null;

    switch (stepToRender) {
      case 0:
        return <ProfileForm rejectionReason={currentStepRejection?.reason} />;
      case 1:
        if (sellerType === 'PRODUCT') {
          return <ProductBusinessInfoForm 
            stepData={stepData.r.data} 
            rejectionReason={currentStepRejection?.reason}
            onStepComplete={handleStepComplete}
          />;
        }
        if(sellerType ==="SERVICE"){
          return <SellerCredForm rejectionReason={currentStepRejection?.reason} />
        }
      case 2:
        if (sellerType === 'PRODUCT') {
          return <ProductShopDetailForm 
            stepData={stepData.r.data}
            rejectionReason={currentStepRejection?.reason}
            onStepComplete={handleStepComplete}
          />;
        }
        if(sellerType ==="SERVICE"){
          return <SellerAboutForm rejectionReason={currentStepRejection?.reason} />
        }
      case 3:
        if (sellerType === 'PRODUCT') {
          return <CategoriesForm 
            stepData={stepData.r.data}
            rejectionReason={currentStepRejection?.reason}
            onStepComplete={handleStepComplete}
          />;
        }
        if(sellerType ==="SERVICE"){
          return <BankDetailForm 
            sellerType={sellerType}
            stepData={stepData.r.data}
            rejectionReason={currentStepRejection?.reason}
            onStepComplete={handleStepComplete}
          />;
        }
      case 4:
        if (sellerType === 'PRODUCT') {
          return <BankDetailForm 
            sellerType={sellerType}
            stepData={stepData.r.data}
            rejectionReason={currentStepRejection?.reason}
            onStepComplete={handleStepComplete}
          />;
        }
        if(sellerType ==="SERVICE"){
          return <ProductShopTiming 
            sellerType={sellerType}
            stepData={stepData.r.data}
            rejectionReason={currentStepRejection?.reason}
            onStepComplete={handleStepComplete}
          />
        }

      case 5:
        if (sellerType === 'PRODUCT') {
          return <ProductShopTiming 
            sellerType={sellerType}
            stepData={stepData.r.data}
            rejectionReason={currentStepRejection?.reason}
            onStepComplete={handleStepComplete}
          />;
        }

      case 6:
        if (sellerType === 'PRODUCT') {
          return <Pending 
            SellerInfo={{ status: status as any }} 
            onRefresh={refetch}
            rejectedSteps={rejectedSteps}
            remarks={remarks}
            onNavigateToStep={handleNavigateToStep}
          />
        }

      case 7:
        return <Pending 
          SellerInfo={{ status: status as any }} 
          onRefresh={refetch}
          rejectedSteps={rejectedSteps}
          remarks={remarks}
          onNavigateToStep={handleNavigateToStep}
        />

      default:
        return (
          <Typography variant="displayMd">
            {t('onboarding.stepComingSoon', { step: stepToRender })}
          </Typography>
        );
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Logo1 height={100} width={100} animated={true} />
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <Typography variant="displayMd" style={styles.error}>
          {t('onboarding.failedToFetchStep')}
        </Typography>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.content}>
          {renderStep()}
        </View>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.gray[50],
  },
  content: {
    flex: 1,
    padding: 12,
    justifyContent: 'flex-start',
  },
  error: {
    color: 'red',
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default OnboardingScreen; 
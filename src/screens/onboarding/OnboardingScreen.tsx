import React from 'react';
import { StyleSheet, View, ActivityIndicator, TouchableWithoutFeedback, Keyboard } from 'react-native';
import { useTranslation } from 'react-i18next';
import Typography from '../../components/ui/Typography';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OnboardingStepResponse } from '../../types/onboarding';
import ProfileForm from '../../components/onboarding/ProfileForm';
import CategoriesForm from '../../components/onboarding/CategoriesForm';
import {
  useGetCurrentStepQuery,
  useSaveProfileMutation,
  useSaveCategoriesMutation,
  useUploadLicenseMutation,
  useSaveBusinessDetailsMutation,
} from '../../redux/apis/onboarding.api';
import theme from '../../theme';
import Logo1 from '../../assets/icons/Logo1';
import ProductLicenseForm from '../../components/onboarding/ProductLicenseForm';
import ProductBusinessInfoForm from '../../components/onboarding/ProductBusinessInfoForm';
import ProductShopDetailForm from '../../components/onboarding/ProductShopDetailForm';
import BankDetailForm from '../../components/onboarding/BankDetailForm';
import ProductShopTiming from '../../components/onboarding/ProductShopTiming';
import Pending from '../../components/onboarding/Pending';
import SellerCredForm from '../../components/onboarding/SellerCredForm';
import SellerAboutForm from '../../components/onboarding/SellerAboutForm';

const OnboardingScreen: React.FC = () => {
  const { t } = useTranslation();
  const { data: stepData, isLoading, error } = useGetCurrentStepQuery();
  

  const renderStep = () => {
    if (!stepData) return null;

    const currentStep = stepData.r.data.currentStep;
    const sellerType = stepData.r.data.sellerType;

    switch (currentStep) {
      case 0:
        return <ProfileForm  />;
      case 1:
        if (sellerType === 'PRODUCT') {
          // return <CategoriesForm />;
          return <ProductBusinessInfoForm />;
        }
        if(sellerType ==="SERVICE"){
          return <SellerCredForm/>
        }
      case 2:
        if (sellerType === 'PRODUCT') {
          // return <ProductLicenseForm />;
          return <ProductShopDetailForm />;
        }
        if(sellerType ==="SERVICE"){
          return <SellerAboutForm/>
        }
      case 3:
        if (sellerType === 'PRODUCT') {
          // return <ProductBusinessInfoForm />;
          return <CategoriesForm />;
        }
        if(sellerType ==="SERVICE"){
          return <BankDetailForm sellerType={sellerType} />;
        }
      case 4:
        if (sellerType === 'PRODUCT') {
          return <BankDetailForm sellerType={sellerType} />;
        }
        if(sellerType ==="SERVICE"){
          return <ProductShopTiming sellerType={sellerType}/>
        }

      case 5:
        if (sellerType === 'PRODUCT') {
          return <ProductShopTiming sellerType={sellerType} />;
        }

      case 6:
        if (sellerType === 'PRODUCT') {
          return <Pending SellerInfo={{ status: stepData.r.data.status as any }}/>
        }

      case 7:
        return <Pending SellerInfo={{ status: stepData.r.data.status as any }}/>

      default:
        return (
          <Typography variant="displayMd">
            {t('onboarding.stepComingSoon', { step: currentStep })}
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
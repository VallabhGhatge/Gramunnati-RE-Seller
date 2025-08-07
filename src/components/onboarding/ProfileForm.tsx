import React, { useState } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import Typography from '../ui/Typography';
import Button from '../ui/Button';
import Input from '../ui/Input';
import theme from '../../theme';
import { useTranslation } from 'react-i18next';
import Logo1 from '../../assets/icons/Logo1';
import LanguageRadioButton from '../common/LanguageRadioButton';
import { useSaveProfileMutation } from '../../redux/apis/onboarding.api';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

interface ProfileFormProps {
  onSubmit: (data: {
    firstName: string;
    lastName: string;
    email: string;
    sellerType: 'PRODUCT' | 'SERVICE';
  }) => void;
}

interface FieldErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  sellerType?: string;
}

const SellerTypes: { key: 'PRODUCT' | 'SERVICE'; label: string; description: string }[] = [
  {
    key: 'PRODUCT',
    label: 'Product-based Seller',
    description: 'e.g. Seeds, Fertilizers, Pesticides, ',
  },
  {
    key: 'SERVICE',
    label: 'Service-based Seller',
    description: 'e.g. Drone spraying, Advisory services, Veterinary doctor',
  },
];

const ProfileForm: React.FC = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [sellerType, setSellerType] = useState<'PRODUCT' | 'SERVICE'>('PRODUCT');
  const [showSellerType, setShowSellerType] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const { t } = useTranslation();
  const [saveProfile, { isLoading }] = useSaveProfileMutation();

  const clearErrors = () => {
    setFieldErrors({});
  };

  const handleContinue = async() => {
    if (!showSellerType) {
      setShowSellerType(true);
      clearErrors();
      return;
    }
    clearErrors();
    
    const validationErrors: FieldErrors = {};
    
    if (!firstName.trim()) {
      validationErrors.firstName = 'First name is required';
    }
    
    if (!lastName.trim()) {
      validationErrors.lastName = 'Last name is required';
    }
    
    if (!email.trim()) {
      validationErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      validationErrors.email = 'Please enter a valid email address';
    }
    
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }
    
    try {
      const result = await saveProfile({ r: {
        firstName,
        lastName,
        email,
        sellerType,
      } }).unwrap();
      
      console.log('Profile saved successfully:', result);
    } catch (err: any) {
      console.error('Failed to save profile:', err);
      if (err?.data?.s?.m?.errors) {
        const errors = err.data.s.m.errors;
        const newFieldErrors: FieldErrors = {};
        if (errors.firstName) {
          newFieldErrors.firstName = errors.firstName[0];
          setShowSellerType(false)
        }
        if (errors.lastName) {
          newFieldErrors.lastName = errors.lastName[0];
          setShowSellerType(false)
        }
        if (errors.email) {
          newFieldErrors.email = errors.email[0];
          setShowSellerType(false)
        }
        if (errors.sellerType) {
          newFieldErrors.sellerType = errors.sellerType[0];
        }
        
        setFieldErrors(newFieldErrors);
      } else {
        setFieldErrors({
          email: 'Something went wrong. Please try again.'
        });
      }
    }
  };

  const handleInputChange = (field: keyof FieldErrors, value: string) => {
    // Clear error when user starts typing
    if (fieldErrors[field]) {
      setFieldErrors(prev => ({ ...prev, [field]: undefined }));
    }
    
    switch (field) {
      case 'firstName':
        setFirstName(value);
        break;
      case 'lastName':
        setLastName(value);
        break;
      case 'email':
        setEmail(value);
        break;
    }
  };

  return (
    <View style={{ flex: 1 , paddingHorizontal:6}}>
      <KeyboardAwareScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        enableOnAndroid={true}
        extraScrollHeight={24}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Logo1 height={100} width={60} />
          {
            showSellerType && 
            <View style={styles.stepStyle}>
            <Typography variant="textSm" style={styles.stepText}>
              Step 00/05
            </Typography>
          </View>
          }
          
        </View>
        {showSellerType ? (
          <>
          <Typography variant="displayMd" style={styles.title}>
          {t('Are you here to sell products or to offer services?')}
            </Typography>
            <Typography variant="textSm" style={styles.subtitle}>
              {t('This helps us set up your dashboard just for you')}
            </Typography>
            </>
        ) : (
          <>
            <Typography variant="displayMd" style={styles.title}>
              {t('Set up your')}{"\n"}
              <Typography variant="displayMd" fontFamily="geist" style={styles.bold}>
                {t('seller profile')}
              </Typography>
            </Typography>
            <Typography variant="textSm" style={styles.subtitle}>
              {t('auth.signupSubtitle')}
            </Typography>
          </>
        )}

        {!showSellerType ? (
          <>
            <Typography variant="textSm" style={styles.label}>{t('First name')}</Typography>
            <Input
              value={firstName}
              onChangeText={(text) => handleInputChange('firstName', text)}
              placeholder={t('Enter your first name')}
              style={styles.input}
              error={fieldErrors.firstName}
              keyboardType="default"
              autoCapitalize="words"
            />

            <Typography variant="textSm" style={styles.label}>{t('Last Name')}</Typography>
            <Input
              value={lastName}
              onChangeText={(text) => handleInputChange('lastName', text)}
              placeholder={t('Enter your last name')}
              style={styles.input}
              error={fieldErrors.lastName}
              keyboardType="default"
              autoCapitalize="words"
            />

            <Typography variant="textSm" style={styles.label}>{t('Email')}</Typography>
            <Input
              value={email}
              onChangeText={(text) => handleInputChange('email', text)}
              placeholder={t('Enter your email ID')}
              style={styles.input}
              error={fieldErrors.email}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </>
        ) : (
          <View style={{ marginTop: 24 }}>
          {SellerTypes.map(lang => (
            <LanguageRadioButton
              key={lang.key}
              label={lang.label}
              description={lang.description}
              checked={sellerType === lang.key}
              onPress={() => {
                setSellerType(lang.key);
                if (fieldErrors.sellerType) {
                  setFieldErrors(prev => ({ ...prev, sellerType: undefined }));
                }
              }}
            />
          ))}
          {fieldErrors.sellerType && (
            <Typography variant="textXs" style={styles.errorText}>
              {fieldErrors.sellerType}
            </Typography>
          )}
        </View>
        )}
        
        <View style={styles.buttonContainer}>
          <Button
            title={showSellerType ? (isLoading ? 'Saving...' : 'Submit') : 'Continue'}
            onPress={handleContinue}
            disabled={!showSellerType && (!firstName.trim() || !lastName.trim() || !email.trim()) || isLoading}
            loading={isLoading}
          />
        </View>
      </KeyboardAwareScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 0,
  },
  title: {
    color: theme.colors.gray[900],
    marginBottom: 4,
    fontWeight: 'bold'
  },
  subtitle: {
    color: theme.colors.gray[700],
    marginBottom: 24,
    fontWeight: 500,
  },
  bold: {
    fontWeight: 'bold',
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
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[200],
  },
  stepStyle:{
    backgroundColor:theme.colors.gray[100],
    paddingHorizontal:12,
    paddingVertical:6,
    borderRadius:16,
  },
  stepText:{
    fontWeight:500
  },
  buttonContainer: {
    paddingVertical: 16,
    backgroundColor: 'white',
    marginTop: 'auto',
  },
  errorText: {
    color: theme.colors.error[500],
    marginTop: 4,
    marginBottom: 8,
    fontWeight: '500',
  }
});

export default ProfileForm; 
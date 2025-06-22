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
  const { t } = useTranslation();
  const [saveProfile, { isLoading }] = useSaveProfileMutation();

  const handleContinue = async() => {
    if (!showSellerType) {
      setShowSellerType(true);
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
      // The cache will be automatically invalidated due to invalidatesTags in the API
    } catch (err) {
      console.error('Failed to save profile:', err);
      // You might want to show an error message to the user here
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
              Step 00/06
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
              onChangeText={setFirstName}
              placeholder={t('Enter your first name')}
              style={styles.input}
            />

            <Typography variant="textSm" style={styles.label}>{t('Last Name')}</Typography>
            <Input
              value={lastName}
              onChangeText={setLastName}
              placeholder={t('Enter your last name')}
              style={styles.input}
            />

            <Typography variant="textSm" style={styles.label}>{t('Email')}</Typography>
            <Input
              value={email}
              onChangeText={setEmail}
              placeholder={t('Enter your email ID')}
              style={styles.input}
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
              onPress={() => setSellerType(lang.key)}
            />
          ))}
        </View>
        )}
        
        <View style={styles.buttonContainer}>
          <Button
            title={showSellerType ? (isLoading ? 'Saving...' : 'Submit') : 'Continue'}
            onPress={handleContinue}
            disabled={!showSellerType && (!firstName || !lastName || !email) || isLoading}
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
  }
});

export default ProfileForm; 
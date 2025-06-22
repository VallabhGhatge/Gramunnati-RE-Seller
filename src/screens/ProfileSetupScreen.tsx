import React, { useState } from 'react';
import { View, StyleSheet, Keyboard, TouchableWithoutFeedback, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Logo from '../assets/icons/logo';
import Typography from '../components/ui/Typography';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import theme from '../theme';
import { AuthStackParamList } from '../types/auth-stack-param.type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import BackIcon from '../assets/icons/BackIcon';
import { useTranslation } from 'react-i18next';
import Logo1 from '../assets/icons/Logo1';

const stateOptions = [
  { label: 'Maharashtra', value: 'maharashtra' },
  { label: 'Gujarat', value: 'gujarat' },
  { label: 'Punjab', value: 'punjab' },
];
const cityOptions = [
  { label: 'Mumbai', value: 'mumbai' },
  { label: 'Pune', value: 'pune' },
  { label: 'Ahmedabad', value: 'ahmedabad' },
];

const ProfileSetupScreen = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const { t } = useTranslation();
  const isFormValid = firstName && lastName && email && address && state && city && pincode;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Logo1 height={100} width={60} />
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: 12, marginBottom: 10 }}>
            <BackIcon />
          </TouchableOpacity>
          <Typography variant="displaySm" style={styles.title}>
            {t('profile.setupYour')}{"\n"}
            <Typography variant="displaySm" fontFamily="geist" style={styles.bold}>
              {t('profile.farmingProfile')}
            </Typography>
          </Typography>
          <Typography variant="textSm" style={styles.subtitle}>
            {t('profile.journeyStarts')}
          </Typography>

          <Typography variant="textSm" style={styles.label}>{t('profile.firstName')}</Typography>
          <Input value={firstName} onChangeText={setFirstName} placeholder={t('profile.enterFirstName')} style={styles.input} />

          <Typography variant="textSm" style={styles.label}>{t('profile.lastName')}</Typography>
          <Input value={lastName} onChangeText={setLastName} placeholder={t('profile.enterLastName')} style={styles.input} />

          <Typography variant="textSm" style={styles.label}>{t('profile.email')}</Typography>
          <Input value={email} onChangeText={setEmail} placeholder={t('profile.enterEmail')} style={styles.input} />

          <Typography variant="textSm" style={styles.label}>{t('profile.address')}</Typography>
          <Input value={address} onChangeText={setAddress} placeholder={t('profile.enterAddress')} style={styles.input} />

          <Typography variant="textSm" style={styles.label}>{t('profile.state')}</Typography>
          <Input
            value={state}
            type="select"
            options={stateOptions}
            onSelect={setState}
            placeholder={t('profile.selectState')}
            style={styles.input}
          />

          <Typography variant="textSm" style={styles.label}>{t('profile.city')}</Typography>
          <Input
            value={city}
            type="select"
            options={cityOptions}
            onSelect={setCity}
            placeholder={t('profile.selectCity')}
            style={styles.input}
          />

          <Typography variant="textSm" style={styles.label}>{t('profile.pincode')}</Typography>
          <Input value={pincode} onChangeText={setPincode} placeholder={t('profile.enterPincode')} style={styles.input} />

          <Button
            title={t('common.continue')}
            style={styles.button}
            disabled={!isFormValid}
            onPress={() => { }}
          />
        </ScrollView>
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
    flexGrow: 1,
    padding: 22,
    justifyContent: 'flex-start',
  },
  logo: {
    marginTop: 24,
    marginBottom: 32,
    alignSelf: 'flex-start',
  },
  title: {
    color: theme.colors.gray[900],
    marginBottom: 4,
    fontWeight: 'bold',
  },
  bold: {
    fontWeight: 'bold',
  },
  subtitle: {
    color: theme.colors.gray[700],
    marginBottom: 8,
    fontWeight: '500',
  },
  label: {
    color: theme.colors.gray[700],
    fontWeight: '500',
    marginBottom: 4,
    marginTop: 18,
  },
  input: {
    width: '100%',
  },
  button: {
    width: '100%',
    marginTop: 24,
  },
});

export default ProfileSetupScreen; 
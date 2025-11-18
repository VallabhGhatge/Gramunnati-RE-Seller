import { View, Text, StyleSheet, Image, TouchableOpacity, Keyboard, TouchableWithoutFeedback } from 'react-native'
import React, { useState } from 'react'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import theme from '../../theme'
import Typography from '../../components/ui/Typography'
import { useNavigation } from '@react-navigation/native'
import { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { AuthStackParamList } from '../../types/auth-stack-param.type'
import { SafeAreaView } from 'react-native-safe-area-context'
import Checkbox from '../../components/ui/Checkbox'
import { useTranslation } from 'react-i18next'
import BackIcon from '../../assets/icons/BackIcon'
import Logo1 from '../../assets/icons/Logo1'
import { useSendOtpMutation } from '../../redux/apis/auth.api'
import { Country } from '../../data/countries'

const LoginScreen = () => {
  const [phone, setPhone] = useState('')
  const [selectedCountry, setSelectedCountry] = useState<Country>({ name: 'India', dial_code: '+91', code: 'IN' });
  const [agreed, setAgreed] = useState(true)
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const { t } = useTranslation();
  const [sendOtp, { isLoading }] = useSendOtpMutation();

  const isPhoneValid = phone.length >= 10; // basic validation

  const handleGetOtp = async () => {
    try {
      const formattedPhone = `${selectedCountry.dial_code}${phone}`; // Add selected country code prefix
      const response = await sendOtp(formattedPhone).unwrap();
      
      if (response.s.s) { // Check if success
        navigation.navigate('OtpScreen', { phone: formattedPhone });
      }
    } catch (error) {
      console.error('Error sending OTP:', error);
      // You might want to show an error message to the user here
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.content}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Logo1 height={100} width={60} />
          </View>
          <View style={{ flex: 1 }}>
            <TouchableOpacity onPress={() => navigation.navigate('LanguageScreen')} style={{ marginRight: 12, marginBottom:10}}>
              <BackIcon />
            </TouchableOpacity>
            <Typography variant="displayMd" style={styles.title}>
              {t('auth.startJourney')}{"\n"}
              <Typography variant="displayMd" fontFamily="geist" style={styles.bold}>
                {t('auth.farmJourney')} <Typography style={styles.emoji}>🚀</Typography>
              </Typography>
            </Typography>
            <Typography variant="textMd" style={styles.subtitle}>
              {t('auth.signupSubtitle')}
            </Typography>

            <Typography variant="textSm" style={styles.label}>{t('auth.phoneNumber')}</Typography>
            <Input
              type='phonenumber'
              value={phone}
              onChangeText={setPhone}
              onCountryChange={setSelectedCountry}
              placeholder={t('auth.enterNumber')}
              style={styles.input}
            />

            <View style={styles.checkboxRow}>
              <Checkbox
                checked={agreed}
                onChange={setAgreed}
                style={{ marginRight: 6 }}
              />
              <Typography variant="textXs" style={styles.agreeText}>
                {t('auth.byLoggingIn')} <Text style={styles.link}>{t('common.termsAndConditions')}</Text> {t('common.or')} <Text style={styles.link}>{t('common.privacyPolicy')}</Text>
              </Typography>
            </View>

            <Button
              title={t('auth.getOtp')}
              onPress={handleGetOtp}
              style={styles.button}
              disabled={!isPhoneValid || !agreed || isLoading}
              loading={isLoading}
            />

            <View style={styles.dividerRow}>
              <View style={styles.divider} />
              <Text style={styles.orText}>{t('common.or')}</Text>
              <View style={styles.divider} />
            </View>

            <Button
              // disabled
              title={t('auth.signupWithGoogle')}
              onPress={() => {/* handle Google sign in */ }}
              variant='outline'
              startIcon={<Image source={require('../../assets/icons/google.png')} style={{ width: 24, height: 24}} />}
            />
          </View>
        </View>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.gray[50],
  },
  content: {
    flex: 1,
    padding: 22,
    justifyContent: 'flex-start',
  },
  logo: {
    marginTop: 24,
    marginBottom: 32,
    alignSelf: 'flex-start',
  },
  emoji: {
    fontSize: 28,
  },
  title: {
    color: theme.colors.gray[900],
    marginBottom: 4,
    fontWeight: 'bold'
  },
  input: {
    width: '100%',
  },
  button: {
    width: '100%',
    marginTop: 12,
  },
  bold: {
    fontWeight: 'bold',
  },
  subtitle: {
    color: theme.colors.gray[700],
    marginBottom: 8,
    fontWeight: 500
  },
  label: {
    color: theme.colors.gray[700],
    fontWeight: '500',
    marginBottom: 4,
    marginTop: 25,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    marginTop: 30
  },
  agreeText: {
    color: theme.colors.gray[500],
    flex: 1,
    flexWrap: 'wrap',
    fontWeight: 500
  },
  link: {
    color: theme.colors.primary[600],
    textDecorationLine: 'underline',
    fontWeight: '500',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 18,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: theme.colors.gray[200],
  },
  orText: {
    marginHorizontal: 12,
    color: theme.colors.gray[500],
    fontWeight: '500',
  },
  googleButton: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderColor: theme.colors.gray[300],
    borderWidth: 1,
    marginTop: 0,
  },
  googleIcon: {
    fontSize: 22,
    marginRight: 8,
    color: '#4285F4',
    fontWeight: 'bold',
  },
})

export default LoginScreen
import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Keyboard, TouchableWithoutFeedback } from 'react-native';
import Button from '../../components/ui/Button';
import theme from '../../theme';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../types/auth-stack-param.type';
import BackIcon from '../../assets/icons/BackIcon';
import { SafeAreaView } from 'react-native-safe-area-context';
import Typography from '../../components/ui/Typography';
import { useTranslation } from 'react-i18next';
import Logo1 from '../../assets/icons/Logo1';
import { useVerifyOtpMutation, useSendOtpMutation } from '../../redux/apis/auth.api';
import { useAuth } from '../../context/AuthContext';
import AlertCircleIcon from '../../assets/icons/AlertCircleIcon';

type OtpScreenRouteProp = RouteProp<AuthStackParamList, 'OtpScreen'>;

const OtpScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const route = useRoute<OtpScreenRouteProp>();
  const { phone } = route.params as { phone: string };
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(20);
  const { t } = useTranslation();
  const { login } = useAuth();
  const inputs = useRef<(TextInput | null)[]>([]);
  const [verifyOtp, { isLoading: isVerifyingOtp }] = useVerifyOtpMutation();
  const [sendOtp, { isLoading: isSendingOtp }] = useSendOtpMutation();
  const [error, setError] = useState<string | null>(null);

  const isOtpValid = otp.length === 6;

  React.useEffect(() => {
    if (timer === 0) return;
    const interval = setInterval(() => setTimer(t => t - 1), 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const handleRetry = async () => {
    if (timer === 0 && !isSendingOtp) {
      setOtp(['', '', '', '', '', '']);
      setError(null);
      if (inputs.current[0]) {
        inputs.current[0].focus();
      }
      try {
        await sendOtp(phone).unwrap();
        setTimer(20);
      } catch (err) {
        console.error('Error resending OTP:', err);
        setError('Failed to resend OTP. Please try again.');
      }
    }
  };

  const handleContinue = async () => {
    setError(null);
    if (otp.join('').length === 6) {
      try {
        const response = await verifyOtp({
          phone,
          otp: otp.join(''),
        }).unwrap();

        if (response.s.s) {
          // Store the access token
          await login({
            accessToken: response.r.data.access_token,
          });
          navigation.navigate('OnboardingScreen');
        }
      } catch (err: any) {
        if (err && err.data && err.data.s && err.data.s.s === false) {
          setError(err.data.s.m);
        } else {
          setError('An unexpected error occurred.');
        }
        console.error('Error verifying OTP:', err);
      }
    }
  };

  const handleKeyPress = (e: any, idx: number) => {
    // Handle backspace
    if (e.nativeEvent.key === 'Backspace') {
      const newOtp = [...otp];
      if (!newOtp[idx] && idx > 0) {
        // If current field is empty and not the first field, move to previous field
        inputs.current[idx - 1]?.focus();
        newOtp[idx - 1] = '';
        setOtp(newOtp);
      } else {
        // Clear current field
        newOtp[idx] = '';
        setOtp(newOtp);
      }
    }
  };

  const handleChange = (text: string, idx: number) => {
    setError(null);
    // Handle paste event
    if (text.length > 1) {
      const digits = text.split('').slice(0, 6);
      const newOtp = [...otp];
      digits.forEach((digit, index) => {
        if (index < 6) {
          newOtp[index] = digit;
        }
      });
      setOtp(newOtp);
      // Focus the next empty field or the last field
      const nextEmptyIndex = newOtp.findIndex(digit => !digit);
      if (nextEmptyIndex !== -1) {
        inputs.current[nextEmptyIndex]?.focus();
      } else {
        inputs.current[5]?.focus();
      }
      return;
    }

    if (/^\d?$/.test(text)) {
      const newOtp = [...otp];
      newOtp[idx] = text;
      setOtp(newOtp);
      
      // Move to next input if there's a value
      if (text && idx < 5) {
        inputs.current[idx + 1]?.focus();
      }
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.content}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Logo1 height={100} width={60} />
          </View>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: 12, marginBottom: 10 }}>
            <BackIcon />
          </TouchableOpacity>
          <Typography variant='displaySm' style={styles.title}>{t('otp.title')}</Typography>
          <Typography variant='textSm' style={styles.subtitle}>
            {t('otp.subtitle')} {phone} <Typography style={styles.edit} onPress={() => navigation.goBack()}>{t('otp.edit')}</Typography>
          </Typography>

          {/* <TextInput
            value={otp}
            onChangeText={setOtp}
            placeholder={t('auth.enterOtp')}
            style={styles.input}
            keyboardType="number-pad"
            maxLength={6}
          /> */}
          <View style={styles.otpRow}>
            {otp.map((digit, idx) => (
              <TextInput
                key={idx}
                ref={ref => {
                  inputs.current[idx] = ref;
                }}
                style={[styles.otpInput, !!error && styles.otpInputError]}
                keyboardType="number-pad"
                maxLength={6}
                value={digit}
                onChangeText={text => handleChange(text, idx)}
                onKeyPress={e => handleKeyPress(e, idx)}
                autoFocus={idx === 0}
                selectTextOnFocus
                textContentType="oneTimeCode"
              />
            ))}
          </View>
          {error && (
            <View style={styles.errorContainer}>
              <AlertCircleIcon color={theme.colors.error[500]} size={18}/>
              <Typography variant="textSm" style={styles.errorText}>
                {error}
              </Typography>
            </View>
          )}
          {/* <Button
            title={t('auth.verifyOtp')}
            onPress={handleVerifyOtp}
            style={styles.button}
            disabled={!isOtpValid || isLoading}
          />

          <View style={styles.resendContainer}>
            <Typography variant="textSm" style={styles.resendText}>
              {t('auth.didntReceiveOtp')}
            </Typography>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Typography variant="textSm" style={styles.resendLink}>
                {t('auth.resendOtp')}
              </Typography>
            </TouchableOpacity>
          </View> */}
          <Typography variant='textSm' style={styles.retryText}>
            {t('otp.didntReceive')} <Typography variant='textSm' style={styles.retryLink} onPress={handleRetry}>{t('otp.retry')}</Typography> {t('otp.timerPrefix')} 00:{timer.toString().padStart(2, '0')}
          </Typography>
          <Button
            title={t('otp.continue')}
            onPress={handleContinue}
            disabled={otp.join('').length !== 6}
            loading={isVerifyingOtp}
          />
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
    padding: 22,
    justifyContent: 'flex-start',
  },
  title: {
    color: theme.colors.gray[900],
    marginBottom: 4,
    fontWeight: 'bold'
  },
  subtitle: {
    color: theme.colors.gray[700],
    marginBottom: 24,
    fontWeight:400
  },
  edit: { color: theme.colors.primary[600], textDecorationLine: 'underline', top:4 },
  otpRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  otpInput: { width: 48, height: 56, borderWidth: 1, borderColor: theme.colors.gray[300], borderRadius: 8, textAlign: 'center', fontSize: 24, color: theme.colors.gray[900] },
  otpInputError: {
    borderColor: theme.colors.error[300],
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  errorText: {
    color: theme.colors.error[500],
    marginLeft: 8,
    fontWeight:400
  },
  retryText: {fontWeight:500, color: theme.colors.gray[500], marginBottom: 24 },
  retryLink: { color: theme.colors.primary[600], textDecorationLine: 'underline', top:4 },
  input: {
    width: '100%',
    height: 48,
    borderWidth: 1,
    borderColor: theme.colors.gray[300],
    borderRadius: 8,
    paddingHorizontal: 16,
    marginBottom: 24,
    fontSize: 16,
    color: theme.colors.gray[900],
  },
  button: {
    width: '100%',
  },
  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  resendText: {
    color: theme.colors.gray[500],
    marginRight: 4,
  },
  resendLink: {
    color: theme.colors.primary[600],
    textDecorationLine: 'underline',
  },
});

export default OtpScreen; 
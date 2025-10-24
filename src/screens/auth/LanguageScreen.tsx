import React, { useEffect } from 'react';
import { View, StyleSheet, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LanguageRadioButton from '../../components/common/LanguageRadioButton';
import { useNavigation } from '@react-navigation/native';
import { useMMKVStorage, storage } from '../../hooks/useMMKVStorage';
import Typography from '../../components/ui/Typography';
import Button from '../../components/ui/Button';
import theme from '../../theme';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../types/auth-stack-param.type';
import { changeLanguage } from '../../i18n';
import Logo1 from '../../assets/icons/Logo1';
import { useTranslation } from 'react-i18next';

const LANGUAGES: { key: string; label: string; description: string }[] = [
  {
    key: 'mr',
    label: 'मराठी',
    description: 'शेतकऱ्यांचा विश्वास, आमचा प्राधान्य',
  },
  {
    key: 'hi',
    label: 'हिंदी',
    description: 'किसानों का विश्वास, हमारी जिम्मेदारी',
  },
  {
    key: 'en',
    label: 'English',
    description: "Farmers' trust, our priority",
  },
];

const LANGUAGE_KEY = 'APP_LANGUAGE';

const LanguageScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const { t } = useTranslation();
  const selected = storage.getString(LANGUAGE_KEY);
  const [localSelected, setLocalSelected] = React.useState<string | null>(selected ?? null);
  // const [loading, setLoading] = React.useState(true);

  // useEffect(() => {
  //   if (selected) {
  //     navigation.reset({ index: 0, routes: [{ name: 'SwipeableSplashScreen' }] });
  //   } else {
  //     setLoading(false);
  //   }
  // }, [selected, navigation]);

  const onAccept = () => {
    if (!localSelected) return;
    changeLanguage(localSelected);
    navigation.reset({ index: 0, routes: [{ name: 'LoginScreen' }] });
  };

  // if (loading) return null;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.content}>
        <Logo1 height={100} width={60} />
        <View style={{ flex: 1 }}>
            <Typography variant="displayMd" fontFamily="geist" style={styles.bold}>
              {t('auth.hello')} <Typography style={styles.emoji}>👋🏼</Typography>
            </Typography>
          <Typography variant="textMd" style={styles.subtitle}>
          {t('auth.whichLanguage')}
          </Typography>
          <View style={{ marginTop: 24 }}>
            {LANGUAGES.map(lang => (
              <LanguageRadioButton
                key={lang.key}
                label={lang.label}
                description={lang.description}
                checked={localSelected === lang.key}
                onPress={() => setLocalSelected(lang.key)}
              />
            ))}
          </View>
        </View>
        <View style={styles.bottomContainer}>
          <Button
            title={t('auth.accept')}
            onPress={onAccept}
            disabled={!localSelected}
            style={([styles.acceptBtn, !localSelected ? styles.acceptBtnDisabled : null].filter(Boolean) as any)}
          />
          <Typography variant="textSm" style={styles.termsText}>
            {t('auth.byClicking')} {' '}
            <Typography
              variant="textSm"
              style={styles.link}
              onPress={() => Linking.openURL('https://your-terms-url.com')}
            >
              {t('common.termsAndConditions')}
            </Typography>
            {' '}{t('auth.andSafetyGuidelines')}
          </Typography>
        </View>
      </View>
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
  logo: {
    marginTop: 24,
    marginBottom: 32,
    alignSelf: 'flex-start',
  },
  title: {
    color: theme.colors.gray[900],
    marginBottom: 4,
    fontWeight: 'bold'
  },
  bold: {
    fontWeight: 'bold',
  },
  emoji: {
    fontSize: 32,
  },
  subtitle: {
    color: theme.colors.gray[700],
    marginBottom: 8,
    fontWeight: 500
  },
  acceptBtn: {
    marginTop: 24,
    width: '100%',
  },
  acceptBtnDisabled: {
    opacity: 0.6,
  },
  termsText: {
    marginTop: 16,
    color: "#5E5E5E",
    textAlign: 'left',
    fontWeight:500
  },
  link: {
    color: theme.colors.primary[600],
    textDecorationLine: 'underline',
    top:5,
    fontWeight:500
  },
  bottomContainer: {
    width: '100%',
    paddingBottom: 16,
    paddingTop: 8,
    backgroundColor: theme.colors.gray[50],
    alignItems: 'center',
  },
});

export default LanguageScreen; 
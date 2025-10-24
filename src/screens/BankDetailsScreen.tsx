import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useGetMe } from '../hooks/useGetMe';
import Typography from '../components/ui/Typography';
import Input from '../components/ui/Input';
import BackIcon from '../assets/icons/BackIcon';
import theme from '../theme';

const BankDetailsScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { userData } = useGetMe();
  
  const [accountHolderName, setAccountHolderName] = useState(userData?.bankDetails?.holderName || '');
  const [accountNumber, setAccountNumber] = useState(userData?.bankDetails?.accountNo || '');
  const [ifscCode, setIfscCode] = useState(userData?.bankDetails?.ifsc || '');
  const [bankName, setBankName] = useState(userData?.bankDetails?.bankName || '');

  const handleBack = () => {
    navigation.goBack();
  };

  const handleSave = () => {
    // TODO: Implement save functionality
    console.log('Save bank details:', { 
      accountHolderName, 
      accountNumber, 
      ifscCode, 
      bankName 
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <BackIcon color={theme.colors.gray[800]} size={24} />
        </TouchableOpacity>
        <Typography variant='displayXs' style={styles.headerTitle}>
          {t('profile.bankDetailsTitle')}
        </Typography>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Account Holder Name Field */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            {t('profile.accountHolderName')}
          </Typography>
          <Input
            value={accountHolderName}
            onChangeText={setAccountHolderName}
            placeholder={t('profile.enterAccountHolderName')}
            style={styles.input}
          />
        </View>

        {/* Account Number Field */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            {t('profile.accountNumber')}
          </Typography>
          <Input
            value={accountNumber}
            onChangeText={setAccountNumber}
            placeholder={t('profile.enterAccountNumber')}
            keyboardType="numeric"
            style={styles.input}
          />
        </View>

        {/* IFSC Code Field */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            {t('profile.ifscCode')}
          </Typography>
          <Input
            value={ifscCode}
            onChangeText={setIfscCode}
            placeholder={t('profile.enterIfscCode')}
            autoCapitalize="characters"
            style={styles.input}
          />
        </View>

        {/* Bank Name Field */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            {t('profile.bankName')}
          </Typography>
          <Input
            value={bankName}
            onChangeText={setBankName}
            placeholder={t('profile.enterBankName')}
            style={styles.input}
          />
        </View>
      </ScrollView>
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
    justifyContent: 'flex-start',
    paddingHorizontal: 20,
    gap: 4,
    paddingTop: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[100],
    borderWidth: 1,
    borderColor: theme.colors.gray[100],
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    color: theme.colors.gray[800],
    fontWeight: 'bold',
  },
  headerSpacer: {
    width: 32,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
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
});

export default BankDetailsScreen;

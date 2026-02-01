import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Linking, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useGetMe } from '../hooks/useGetMe';
import Typography from '../components/ui/Typography';
import Input from '../components/ui/Input';
import BackIcon from '../assets/icons/BackIcon';
import DocumentIcon from '../components/icons/DocumentIcon';
import ViewIcon from '../components/icons/ViewIcon';
import DownloadIcon from '../components/icons/DownloadIcon';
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

  const handleViewFile = async (url: string) => {
    try {
      // Ensure URL has proper protocol
      let fileUrl = url.trim();
      if (!fileUrl.startsWith('http://') && !fileUrl.startsWith('https://')) {
        fileUrl = `https://${fileUrl}`;
      }
      
      // Try to open directly - canOpenURL can be unreliable
      await Linking.openURL(fileUrl);
    } catch (error: any) {
      console.error('Error viewing file:', error);
      Alert.alert(
        'Unable to Open File',
        'Could not open the file. Please check your internet connection or try again later.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleDownloadFile = async (url: string) => {
    try {
      // Ensure URL has proper protocol
      let fileUrl = url.trim();
      if (!fileUrl.startsWith('http://') && !fileUrl.startsWith('https://')) {
        fileUrl = `https://${fileUrl}`;
      }
      
      // For download, we can try to open the URL directly
      // On mobile browsers, this will trigger download or open in browser
      await Linking.openURL(fileUrl);
    } catch (error: any) {
      console.error('Error downloading file:', error);
      Alert.alert(
        'Unable to Download File',
        'Could not download the file. Please check your internet connection or try again later.',
        [{ text: 'OK' }]
      );
    }
  };

  const getFileName = (url: string, name: string | null) => {
    if (name) return name;
    const fileName = url.split('/').pop() || 'Cancelled_cheque.pdf';
    return fileName.length > 30 ? fileName.substring(0, 30) + '...' : fileName;
  };

  const cancelledCheque = userData?.bankDetails?.cancelledCheque;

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

        {/* Cancelled Cheque Field */}
        {cancelledCheque && (
          <View style={styles.inputContainer}>
            <Typography variant="textSm" style={styles.label}>
              {t('profile.cancelledcheque')}
            </Typography>
            <View style={styles.fileContainer}>
              <View style={styles.fileInfo}>
                <DocumentIcon size={24} color={theme.colors.error[600]} />
                <Typography variant="textSm" style={styles.fileName} numberOfLines={1}>
                  {getFileName(cancelledCheque.url, cancelledCheque.name)}
                </Typography>
              </View>
              <View style={styles.fileActions}>
                <TouchableOpacity 
                  style={styles.actionButton}
                  onPress={() => handleViewFile(cancelledCheque.url)}
                >
                  <ViewIcon size={20} color={theme.colors.gray[600]} />
                </TouchableOpacity>
                {/* <TouchableOpacity 
                  style={styles.actionButton}
                  onPress={() => handleDownloadFile(cancelledCheque.url)}
                >
                  <DownloadIcon size={20} color={theme.colors.gray[600]} />
                </TouchableOpacity> */}
              </View>
            </View>
          </View>
        )}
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
  fileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  fileName: {
    color: theme.colors.gray[800],
    flex: 1,
    marginLeft: 12,
  },
  fileActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    padding: 4,
    marginLeft: 8,
  },
});

export default BankDetailsScreen;

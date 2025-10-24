import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useGetMe } from '../hooks/useGetMe';
import { useUpdateBasicDetailsMutation } from '../redux/apis/auth.api';
import Typography from '../components/ui/Typography';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import BackIcon from '../assets/icons/BackIcon';
import theme from '../theme';

const BasicDetailsScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { userData, refetch } = useGetMe();
  const [updateBasicDetails, { isLoading }] = useUpdateBasicDetailsMutation();
  
  const [firstName, setFirstName] = useState(userData?.basicDetails?.firstName || '');
  const [lastName, setLastName] = useState(userData?.basicDetails?.lastName || '');
  const [email, setEmail] = useState(userData?.basicDetails?.email || '');

  const handleBack = () => {
    navigation.goBack();
  };

  const handleSave = async () => {
    try {
      if (!firstName.trim() || !lastName.trim() || !email.trim()) {
        Alert.alert(t('profile.error'), t('profile.pleaseFillInAllFields'));
        return;
      }

      await updateBasicDetails({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        sellerType: 'PRODUCT'
      }).unwrap();

      // Refetch user data to get updated information
      await refetch();

      Alert.alert(t('profile.success'), t('profile.basicDetailsUpdatedSuccessfully'), [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      console.error('Error updating basic details:', error);
      Alert.alert(t('profile.error'), t('profile.failedToUpdateBasicDetails'));
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <BackIcon color={theme.colors.gray[800]} size={24} />
        </TouchableOpacity>
        <Typography variant="displayXs" style={styles.headerTitle}>
          {t('profile.basicDetailsTitle')}
        </Typography>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* First Name Field */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            {t('profile.firstName')}
          </Typography>
          <Input
            value={firstName}
            onChangeText={setFirstName}
            placeholder={t('profile.enterFirstName')}
            style={styles.input}
          />
        </View>

        {/* Last Name Field */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            {t('profile.lastName')}
          </Typography>
          <Input
            value={lastName}
            onChangeText={setLastName}
            placeholder={t('profile.enterLastName')}
            style={styles.input}
          />
        </View>

        {/* Email Field */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            {t('profile.email')}
          </Typography>
          <Input
            value={email}
            onChangeText={setEmail}
            placeholder={t('profile.enterEmail')}
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />
        </View>

        {/* Save Button */}
        <View style={styles.buttonContainer}>
          <Button
            onPress={handleSave}
            title={isLoading ? t('profile.saving') : t('profile.saveChanges')}
            loading={isLoading}
            disabled={isLoading || !firstName.trim() || !lastName.trim() || !email.trim()}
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
    marginBottom: 12,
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
  buttonContainer: {
    paddingTop: 20,
    paddingBottom: 20,
  },
});

export default BasicDetailsScreen;

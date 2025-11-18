import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useGetMe } from '../hooks/useGetMe';
import { useSaveShopAddressMutation } from '../redux/apis/onboarding.api';
import Typography from '../components/ui/Typography';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import BackIcon from '../assets/icons/BackIcon';
import theme from '../theme';

const ShopDetailsScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { userData, refetch } = useGetMe();
  const [saveShopAddress, { isLoading }] = useSaveShopAddressMutation();
  
  const [shopName, setShopName] = useState(userData?.shopDetails?.address?.recipientName || '');
  const [shopAddress, setShopAddress] = useState(userData?.shopDetails?.address?.addressLine1 || '');
  const [village, setVillage] = useState(userData?.shopDetails?.address?.village || '');
  const [pinCode, setPinCode] = useState(userData?.shopDetails?.address?.postalCode || '');
  const [state, setState] = useState(userData?.shopDetails?.address?.state || '');
  const [district, setDistrict] = useState(userData?.shopDetails?.address?.district || '');

  const handleBack = () => {
    navigation.goBack();
  };

  const handleSave = async () => {
    try {
      if (!shopName.trim() || !shopAddress.trim() || !village.trim() || !pinCode.trim() || !state.trim() || !district.trim()) {
        Alert.alert(t('profile.error'), t('profile.pleaseFillInAllFields'));
        return;
      }

      const formData = new FormData();
      formData.append('shopName', shopName.trim());
      formData.append('addressLine1', shopAddress.trim());
      formData.append('village', village.trim());
      formData.append('pinCode', pinCode.trim());
      formData.append('state', state.trim());
      formData.append('district', district.trim());

      await saveShopAddress(formData).unwrap();

      // Refetch user data to get updated information
      await refetch();

      Alert.alert(t('profile.success'), t('profile.shopDetailsUpdatedSuccessfully'), [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      console.error('Error updating shop details:', error);
      Alert.alert(t('profile.error'), t('profile.failedToUpdateShopDetails'));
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
          {t('profile.shopDetailsTitle')}
        </Typography>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Shop Name Field */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            {t('profile.shopName')}
          </Typography>
          <Input
            value={shopName}
            onChangeText={setShopName}
            placeholder={t('profile.enterShopName')}
            style={styles.input}
          />
        </View>

        {/* Shop Address Field */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            {t('profile.shopAddress')}
          </Typography>
          <Input
            value={shopAddress}
            onChangeText={setShopAddress}
            placeholder={t('profile.enterShopAddress')}
            style={styles.input}
          />
        </View>

        {/* Village Field */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            {t('profile.village')}
          </Typography>
          <Input
            value={village}
            onChangeText={setVillage}
            placeholder={t('profile.enterVillage')}
            style={styles.input}
          />
        </View>

        {/* Pin Code Field */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            {t('profile.pinCode')}
          </Typography>
          <Input
            value={pinCode}
            onChangeText={setPinCode}
            placeholder={t('profile.enterPinCode')}
            keyboardType="numeric"
            style={styles.input}
          />
        </View>

        {/* State Field */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            {t('profile.state')}
          </Typography>
          <Input
            value={state}
            onChangeText={setState}
            placeholder={t('profile.enterState')}
            style={styles.input}
          />
        </View>

        {/* District Field */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            {t('profile.district')}
          </Typography>
          <Input
            value={district}
            onChangeText={setDistrict}
            placeholder={t('profile.enterDistrict')}
            style={styles.input}
          />
        </View>

        {/* Save Button */}
        <View style={styles.buttonContainer}>
          <Button
            onPress={handleSave}
            title={isLoading ? t('profile.saving') : t('profile.saveChanges')}
            loading={isLoading}
            disabled={isLoading || !shopName.trim() || !shopAddress.trim() || !village.trim() || !pinCode.trim() || !state.trim() || !district.trim()}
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

export default ShopDetailsScreen;

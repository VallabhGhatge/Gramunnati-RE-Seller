import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useGetMe } from '../hooks/useGetMe';
import Typography from '../components/ui/Typography';
import theme from '../theme';
import LogoutIcon from '../assets/icons/LogoutIcon';
import BackIcon from '../assets/icons/BackIcon';
import RightArrowIcon2 from '../assets/icons/RightArrowIcon2';
import PersonCardIcon from '../assets/icons/PersonCardIcon';
import BuildingIcon from '../assets/icons/BuildingIcon';
import ClockIcon from '../assets/icons/ClockIcon';
import BankIcon from '../assets/icons/BankIcon';
import OfferIcon from '../assets/icons/OfferIcon';
import TicketIcon from '../assets/icons/TicketIcon';
import NotificationIcon from '../assets/icons/NotificationIcon';
import LanguageIconAsset from '../assets/icons/LanguageIcon';
import WalletIcon from '../assets/icons/WalletIcon';
import ClipboardIcon from '../assets/icons/ClipboardIcon';
import { NavigationService } from '../utils/NavigationService';

// Icons for profile sections
const BasicDetailsIcon = () => <PersonCardIcon width={20} height={20} />;
const ShopDetailsIcon = () => <BuildingIcon width={20} height={20} />;
const ShopTimingsIcon = () => <ClockIcon width={20} height={20} />;
const BankDetailsIcon = () => <BankIcon width={20} height={20} />;
const OfferManagementIcon = () => <OfferIcon width={20} height={20} />;
const ComboManagementIcon = () => <TicketIcon width={20} height={20} />;
const NotificationsIcon = () => <NotificationIcon width={20} height={20} />;
const LanguageIcon = () => <LanguageIconAsset width={20} height={20} />;
const ShareEarnIcon = () => <WalletIcon width={20} height={20} />;
const TermsIcon = () => <ClipboardIcon width={20} height={20} />;

const ProfileScreen = () => {
  const { t } = useTranslation();
  const { logout } = useAuth();
  const { userData } = useGetMe();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const handleBack = () => {
    NavigationService.goBack();
  };

  const handleBasicDetails = () => {
    NavigationService.navigate('BasicDetails');
  };

  const handleShopDetails = () => {
    NavigationService.navigate('ShopDetails');
  };

  const handleShopTimings = () => {
    NavigationService.navigate('ShopTimings');
  };

  const handleBankDetails = () => {
    NavigationService.navigate('BankDetails');
  };

  const handleCategoryLicenses = () => {
    NavigationService.navigate('CategoryLicenses');
  };

  const handleOfferManagement = () => {
    NavigationService.navigate('OfferManagement');
  };

  const handleComboManagement = () => {
    NavigationService.navigate('ComboManagement');
  };

  const handleHelpAndSupport = () => {
    NavigationService.navigate('HelpAndSupport');
  };

  const handleLanguageChange = () => {
    NavigationService.navigate('LanguageSelection');
  };

  const handleShareEarn = () => {
    console.log('Navigate to Share and Earn');
  };

  const handleTermsPolicies = () => {
    console.log('Navigate to Terms and Policies');
  };

  const ProfileSectionItem: React.FC<{
    icon: React.ComponentType<any>;
    title: string;
    onPress: () => void;
    showArrow?: boolean;
    showToggle?: boolean;
    toggleValue?: boolean;
    onToggleChange?: (value: boolean) => void;
    textColor?: string;
  }> = ({
    icon: Icon,
    title,
    onPress,
    showArrow = true,
    showToggle = false,
    toggleValue = false,
    onToggleChange = () => { },
    textColor = theme.colors.gray[800]
  }) => (
      <TouchableOpacity
        style={styles.sectionItem}
        onPress={onPress}
        activeOpacity={0.7}
        disabled={showToggle}
      >
        <View style={styles.sectionItemLeft}>
          <Icon />
          <Typography variant="textMd" style={[styles.sectionItemText, { color: textColor }]}>
            {title}
          </Typography>
        </View>
        <View style={styles.sectionItemRight}>
          {showToggle ? (
            <Switch
              value={toggleValue}
              onValueChange={onToggleChange}
              trackColor={{ false: theme.colors.gray[200], true: theme.colors.primary[600] }}
              thumbColor={toggleValue ? '#fff' : theme.colors.gray[300]}
            />
          ) : showArrow ? (
            <RightArrowIcon2 color={theme.colors.gray[400]} width={16} height={16} />
          ) : null}
        </View>
      </TouchableOpacity>
    );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <BackIcon color={theme.colors.gray[800]} size={24} />
        </TouchableOpacity>
        <Typography variant="displayXs" style={styles.headerTitle}>
          {t('profile.myProfile')}
        </Typography>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Personal Details Section */}
        <View style={styles.section}>
          <Typography variant="textSm" style={styles.sectionTitle}>
            {t('profile.personalDetails')}
          </Typography>

          <ProfileSectionItem
            icon={BasicDetailsIcon}
            title={t('profile.basicDetails')}
            onPress={handleBasicDetails}
          />

          <ProfileSectionItem
            icon={ShopDetailsIcon}
            title={t('profile.shopClinicDetails')}
            onPress={handleShopDetails}
          />

          <ProfileSectionItem
            icon={ShopTimingsIcon}
            title={t('profile.shopTimings')}
            onPress={handleShopTimings}
          />

          <ProfileSectionItem
            icon={BankDetailsIcon}
            title={t('profile.bankDetails')}
            onPress={handleBankDetails}
          />

          <ProfileSectionItem
            icon={TermsIcon}
            title={t('profile.categoryLicenses') || 'Category / Licenses'}
            onPress={handleCategoryLicenses}
          />

          <ProfileSectionItem
            icon={OfferManagementIcon}
            title={t('profile.offerManagement')}
            onPress={handleOfferManagement}
          />

          <ProfileSectionItem
            icon={ComboManagementIcon}
            title={t('profile.comboManagement')}
            onPress={handleComboManagement}
          />

          <ProfileSectionItem
            icon={ComboManagementIcon}
            title={t('profile.helpAndSupport')}
            onPress={handleHelpAndSupport}
          />
        </View>

        {/* App Settings Section */}
        <View style={styles.section}>
          <Typography variant="textSm" style={styles.sectionTitle}>
            {t('profile.appSettings')}
          </Typography>

          <ProfileSectionItem
            icon={NotificationsIcon}
            title={t('profile.notifications')}
            onPress={() => { }}
            showArrow={false}
            showToggle={true}
            toggleValue={notificationsEnabled}
            onToggleChange={setNotificationsEnabled}
          />

          <ProfileSectionItem
            icon={LanguageIcon}
            title={t('profile.changeAppLanguage')}
            onPress={handleLanguageChange}
          />

          <ProfileSectionItem
            icon={ShareEarnIcon}
            title={t('profile.shareAndEarn')}
            onPress={handleShareEarn}
          />

          <ProfileSectionItem
            icon={TermsIcon}
            title={t('profile.termsAndPolicies')}
            onPress={handleTermsPolicies}
          />

          <ProfileSectionItem
            icon={() => <LogoutIcon color={theme.colors.error[600]} size={20} />}
            title={t('profile.logOut')}
            onPress={logout}
            showArrow={false}
            textColor={theme.colors.error[600]}
          />
        </View>

      </ScrollView>
    </View>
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
    paddingTop: 60,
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
  },
  section: {
    marginTop: 12,
  },
  sectionTitle: {
    color: theme.colors.gray[800],
    fontWeight: '600',
    marginBottom: 16,
  },
  sectionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 0,
    // borderBottomWidth: 1,
    // borderBottomColor: theme.colors.gray[100],
  },
  sectionItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sectionItemRight: {
    alignItems: 'center',
  },
  sectionItemText: {
    fontWeight: '500',
  },
});

export default ProfileScreen; 
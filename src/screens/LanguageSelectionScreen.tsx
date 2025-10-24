import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../context/LanguageContext';
import Typography from '../components/ui/Typography';
import Button from '../components/ui/Button';
import theme from '../theme';
import BackIcon from '../assets/icons/BackIcon';
import { NavigationService } from '../utils/NavigationService';
import LanguageRadioButton from '../components/common/LanguageRadioButton';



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

const LanguageSelectionScreen = () => {
  const { t } = useTranslation();
  const { currentLanguage, changeAppLanguage, isLoading } = useLanguage();
  const [selectedLanguage, setSelectedLanguage] = useState<string>(currentLanguage);

  const handleBack = () => {
    NavigationService.goBack();
  };

  const handleSave = async () => {
    if (selectedLanguage !== currentLanguage) {
      await changeAppLanguage(selectedLanguage);
    }
    NavigationService.goBack();
  };

  // const LanguageRadioButton: React.FC<{
  //   label: string;
  //   description: string;
  //   checked: boolean;
  //   onPress: () => void;
  // }> = ({ label, description, checked, onPress }) => (
  //   <TouchableOpacity
  //     style={[styles.radioButton, checked && styles.radioButtonSelected]}
  //     onPress={onPress}
  //     activeOpacity={0.7}
  //   >
  //     <View style={styles.radioButtonContent}>
  //       <View style={styles.radioButtonLeft}>
  //         <View style={[styles.radioCircle, checked && styles.radioCircleSelected]}>
  //           {checked && <View style={styles.radioInner} />}
  //         </View>
  //         <View style={styles.radioTextContainer}>
  //           <Typography variant="textLg" style={styles.radioLabel}>
  //             {label}
  //           </Typography>
  //           <Typography variant="textSm" style={styles.radioDescription}>
  //             {description}
  //           </Typography>
  //         </View>
  //       </View>
  //     </View>
  //   </TouchableOpacity>
  // );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <BackIcon color={theme.colors.gray[800]} size={24} />
        </TouchableOpacity>
        <Typography variant="displayXs" style={styles.headerTitle}>
          {t('languages.selectLanguage')}
        </Typography>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.languageContainer}>
          <Typography variant="textMd" style={styles.subtitle}>
            {t('languages.selectLanguageDescription')}
          </Typography>
          
          <View style={styles.languageList}>
            {LANGUAGES.map(lang => (
              <LanguageRadioButton
                key={lang.key}
                label={lang.label}
                description={lang.description}
                checked={selectedLanguage === lang.key}
                onPress={() => setSelectedLanguage(lang.key)}
              />
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomContainer}>
        <Button
          title={t('common.save')}
          onPress={handleSave}
          disabled={isLoading || selectedLanguage === currentLanguage}
          style={[
            styles.saveBtn,
            (isLoading || selectedLanguage === currentLanguage) ? styles.saveBtnDisabled : null
          ].filter(Boolean) as any}
        />
      </View>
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
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[100],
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
  languageContainer: {
    paddingTop: 24,
  },
  subtitle: {
    color: theme.colors.gray[600],
    marginBottom: 24,
    textAlign: 'center',
  },
  languageList: {
    gap: 12,
  },
  radioButton: {
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
    borderRadius: 12,
    padding: 16,
    backgroundColor: '#fff',
  },
  radioButtonSelected: {
    borderColor: theme.colors.primary[600],
    backgroundColor: theme.colors.primary[50],
  },
  radioButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  radioButtonLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: theme.colors.gray[300],
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircleSelected: {
    borderColor: theme.colors.primary[600],
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.colors.primary[600],
  },
  radioTextContainer: {
    flex: 1,
  },
  radioLabel: {
    color: theme.colors.gray[800],
    fontWeight: '600',
    marginBottom: 4,
  },
  radioDescription: {
    color: theme.colors.gray[600],
  },
  bottomContainer: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[100],
  },
  saveBtn: {
    backgroundColor: theme.colors.primary[600],
  },
  saveBtnDisabled: {
    backgroundColor: theme.colors.gray[300],
  },
});

export default LanguageSelectionScreen;

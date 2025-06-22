import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import Typography from '../ui/Typography';
import { ProductCategory } from '../../types/onboarding';
import Logo1 from '../../assets/icons/Logo1';
import theme from '../../theme';
import { useTranslation } from 'react-i18next';
import LanguageCheckButton from '../common/LanguageCheckButton';
import Button from '../ui/Button';
import { useSaveCategoriesMutation } from '../../redux/apis/onboarding.api';

interface CategoriesFormProps {
  onSubmit: (categories: ProductCategory[]) => void;
}

const productCategories: { key: string; label: string; description: string }[] = [
  {
    key: 'SEEDS',
    label: 'Seeds',
    description: 'Good quality seeds for better crops ',
  },
  {
    key: 'FERTILIZERS',
    label: 'Fertilizers',
    description: 'To make your soil stronger and crops healthier',
  },
  {
    key: 'PESTICIDES',
    label: 'Pesticides',
    description: 'To protect crops from pests and inscects',
  },
];

const CategoriesForm: React.FC = () => {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [saveCategories, { isLoading }] = useSaveCategoriesMutation();
  const { t } = useTranslation();
  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const handleSubmit = async () => {
    try {
      await saveCategories({ r: { productCategories: selectedCategories as ProductCategory[] } }).unwrap();
    } catch (err) {
      console.error('Failed to save categories:', err);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, paddingHorizontal:6}}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      <View style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Logo1 height={100} width={60} />
            {
              <View style={styles.stepStyle}>
                <Typography variant="textSm" style={styles.stepText}>
                  Step 01/06
                </Typography>
              </View>
            }
          </View>

          <Typography variant="displayMd" style={styles.title}>
            {t('Choose what')}{"\n"}
            <Typography variant="displayMd" fontFamily="geist" style={styles.bold}>
              {t('you sell')}
            </Typography>
          </Typography>
          <Typography variant="textSm" style={styles.subtitle}>
            {t('This helps build trust with buyers and keeps your shop verified')}
          </Typography>

          <View style={{ marginTop: 24 }}>
            {productCategories.map(cat => (
              <LanguageCheckButton
                key={cat.key}
                label={cat.label}
                description={cat.description}
                checked={selectedCategories.includes(cat.key)}
                onPress={() => toggleCategory(cat.key)}
              />
            ))}
          </View>
          
          <View style={styles.buttonContainer}>
            <Button
              title={isLoading ? 'Saving...' : 'Next'}
              onPress={() => handleSubmit()}
              disabled={selectedCategories.length === 0 || isLoading}
              loading={isLoading}
            />
          </View>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
    // <View style={styles.container}>
    //   <Typography variant="displayMd" style={styles.title}>
    //     Select Product Categories
    //   </Typography>

    //   <View style={styles.categories}>
    //     {(['SEEDS', 'FERTILIZERS', 'PESTICIDES'] as ProductCategory[]).map((category) => (
    //       <TouchableOpacity
    //         key={category}
    //         style={[
    //           styles.category,
    //           selectedCategories.includes(category) && styles.categorySelected,
    //         ]}
    //         onPress={() => toggleCategory(category)}
    //       >
    //         <Typography
    //           variant="textMd"
    //           style={[
    //             styles.categoryText,
    //             selectedCategories.includes(category) && styles.categoryTextSelected,
    //           ]}
    //         >
    //           {category.charAt(0) + category.slice(1).toLowerCase()}
    //         </Typography>
    //       </TouchableOpacity>
    //     ))}
    //   </View>

    //   <Button
    //     title="Continue"
    //     onPress={() => onSubmit(selectedCategories)}
    //     disabled={selectedCategories.length === 0}
    //   />
    // </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  categories: {
    gap: 12,
    marginBottom: 24,
  },
  category: {
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 8,
  },
  categorySelected: {
    borderColor: '#007AFF',
    backgroundColor: '#F0F8FF',
  },
  categoryText: {
    color: '#000',
  },
  categoryTextSelected: {
    color: '#007AFF',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 0,
  },
  stepStyle: {
    backgroundColor: theme.colors.gray[100],
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  stepText: {
    fontWeight: 500
  },
  title: {
    color: theme.colors.gray[900],
    marginBottom: 4,
    fontWeight: 'bold'
  },
  subtitle: {
    color: theme.colors.gray[700],
    marginBottom: 12,
    fontWeight: 500,
  },
  bold: {
    fontWeight: 'bold',
  },
  buttonContainer: {
    paddingVertical: 16,
    backgroundColor: 'white',
    marginTop: 'auto',
  }
});

export default CategoriesForm; 
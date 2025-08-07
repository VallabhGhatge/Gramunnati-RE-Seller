import { View, StyleSheet } from 'react-native'
import React, { useState } from 'react'
import Typography from '../components/ui/Typography'
import theme from '../theme'
import { useTranslation } from 'react-i18next'
import { SafeAreaView } from 'react-native-safe-area-context'
import BackIcon from '../assets/icons/BackIcon'
import { TouchableOpacity } from 'react-native'
import { NavigationService } from '../utils/NavigationService'
import { Divider } from 'react-native-paper'
import Input from '../components/ui/Input'
import { productCategories } from '../components/onboarding/CategoriesForm'
import Button from '../components/ui/Button'
import { useDispatch } from 'react-redux'
import { openSheet } from '../redux/slices/common.slice'
import { SheetContentType } from '../types/sheet-content.type'

const AddProductScreen = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const [productName, setProductName] = useState("")
  const [category, setCategory] = useState("")
  const [variants, setVariants] = useState<any[]>([])

  const handleGoBack = () => {
    NavigationService.goBack();
  };

  const handleAddVariant = () => {
    dispatch(openSheet({
      contentType: SheetContentType.VARIANT_FORM,
      contentProps: {
        onSave: (variant: any) => {
          setVariants(prev => [...prev, variant]);
        }
      },
      config: {
        height: 'large',
      }
    }));
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleGoBack}>
          <BackIcon />
        </TouchableOpacity>
        <Typography variant="displayXs" style={styles.title}>
          {t('products.addProduct')}
        </Typography>
      </View>

      <Divider />

      <View style={{ padding: 16, flex: 1, }}>
        <Typography variant="textSm" style={styles.label}>{t('Product name')}</Typography>
        <Input
          value={productName}
          onChangeText={text => {
            setProductName(text);
          }}
          placeholder={t('Enter product name')}
          style={styles.input}
        />

        <Typography variant="textSm" style={styles.label}>{t('Category')}</Typography>
        <Input
          value={category}
          type="select"
          options={productCategories.map(({ key, label }) => ({ key, label, value: key }))}
          onSelect={val => {
            setCategory(val);
          }}
          placeholder={t('Select category')}
          style={styles.input}
        />

        <Button variant='outline' title={'Add New Variant'} onPress={handleAddVariant} style={{ marginTop: 12 }} />

        {/* Display added variants */}
        {variants.length > 0 && (
          <View style={styles.variantsContainer}>
            <Typography variant="textSm" style={styles.variantsTitle}>
              {t('Added Variants')} ({variants.length})
            </Typography>
            {variants.map((variant, index) => (
              <View key={index} style={styles.variantItem}>
                <Typography variant="textSm" style={styles.variantName}>
                  {variant.name}
                </Typography>
                <Typography variant="textSm" style={styles.variantPrice}>
                  ₹{variant.price}
                </Typography>
              </View>
            ))}
          </View>
        )}

        <Button variant='primary' title={'Add New Product'} onPress={() => console.log("")} style={{ marginTop: 'auto' }} />
      </View>

    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF'
  },
  header: {
    display: 'flex',
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
  },
  title: {
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  contentTitle: {
    color: theme.colors.gray[900],
    marginBottom: 8,
    fontWeight: '600',
  },
  contentText: {
    color: theme.colors.gray[700],
    lineHeight: 20,
  },
  label: {
    color: theme.colors.gray[700],
    fontWeight: '500',
    marginBottom: 4,
    marginTop: 12,
  },
  input: {
    width: '100%',
  },
  variantsContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: theme.colors.gray[50],
    borderRadius: 8,
  },
  variantsTitle: {
    color: theme.colors.gray[900],
    fontWeight: '600',
    marginBottom: 8,
  },
  variantItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: 'white',
    borderRadius: 6,
    marginBottom: 4,
  },
  variantName: {
    color: theme.colors.gray[900],
    fontWeight: '500',
  },
  variantPrice: {
    color: theme.colors.primary[600],
    fontWeight: '600',
  },
})

export default AddProductScreen 
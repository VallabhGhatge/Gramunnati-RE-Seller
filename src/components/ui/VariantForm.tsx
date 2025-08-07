import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity, Animated } from 'react-native';
import Typography from './Typography';
import theme from '../../theme';
import { useTranslation } from 'react-i18next';
import Input from './Input';
import Button from './Button';
import { useDispatch } from 'react-redux';
import { closeSheet } from '../../redux/slices/common.slice';
import FileUpload from './FileUpload';

interface VariantFormProps {
  onSave?: (variant: any) => void;
}

const VariantForm: React.FC<VariantFormProps> = ({ onSave }) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const [variantName, setVariantName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [stock, setStock] = useState('');
  const [tags, setTags] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [switchAnimation] = useState(new Animated.Value(isActive ? 1 : 0));

  const toggleSwitch = () => {
    const newValue = !isActive;
    setIsActive(newValue);
    
    Animated.timing(switchAnimation, {
      toValue: newValue ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const translateX = switchAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [2, 22], // Adjust these values based on your track width
  });

  const handleSave = async () => {
    if (!variantName.trim() || !price.trim()) {
      return;
    }

    setIsLoading(true);
    try {
      const variantData = {
        name: variantName,
        price: parseFloat(price),
        description: description.trim() || undefined,
        isActive, // include the switch value
      };

      onSave?.(variantData);
      dispatch(closeSheet());
    } catch (error) {
      console.error('Error saving variant:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    dispatch(closeSheet());
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Typography variant="textXl" style={styles.title}>
            {t('Add New Variant')}
          </Typography>
        </View>

        <View style={styles.form}>
          <Typography variant="textSm" style={styles.label}>
            {t('Variant Name')} *
          </Typography>
          <Input
            value={variantName}
            onChangeText={setVariantName}
            placeholder={t('Enter variant name')}
            style={styles.input}
          />

          <Typography variant="textSm" style={styles.label}>
            {t('Description')}
          </Typography>
          <Input
            value={description}
            onChangeText={setDescription}
            placeholder={t('Enter a description...')}
            style={styles.input}
            multiline={true}
          />

          <Typography variant="textSm" style={styles.label}>
            {t('Product images')}
          </Typography>
          <FileUpload
            onFileSelect={() => { }}
            maxSize={10}
            uploadProgress={0}
            selectedFile={null}
            onFileDelete={() => { }}

          />


          <Typography variant="textSm" style={[styles.label, { marginTop: 20 }]}>
            {t('Price')}
          </Typography>
          <Input
            value={price}
            onChangeText={setPrice}
            placeholder={t('Enter price')}
            keyboardType="numeric"
            style={styles.input}
          />

          <Typography variant="textSm" style={styles.label}>
            {t('Stock')}
          </Typography>
          <Input
            value={stock}
            onChangeText={setStock}
            placeholder={t('Enter Stock')}
            style={styles.input}
          />


          <Typography variant="textSm" style={styles.label}>
            {t('Tags')}
          </Typography>
          <Input
            value={tags}
            type="select"
            options={[]}
            onSelect={val => {
              setTags(val);
              // if (bankNameError) setBankNameError(undefined);
            }}
            // onBlur={() => setBankNameError(validateBankName(bankName))}
            placeholder={t('Select category')}
            style={styles.input}
          // error={bankNameError}
          />

          {/* Activate Product Switch */}
          <View style={{ flexDirection: 'row', alignItems: 'center',}}>
            <TouchableOpacity
              onPress={toggleSwitch}
              style={styles.customSwitch}
              activeOpacity={0.8}
            >
              <View style={[styles.switchTrack, { backgroundColor: '#00381D' }]}>
                <Animated.View
                  style={[
                    styles.switchThumb,
                    {
                      transform: [{ translateX }],
                    },
                  ]}
                />
              </View>
            </TouchableOpacity>
            <Typography variant="textMd" style={[styles.label, { marginBottom: 0, flex: 1, marginLeft: 12 }]}> 
              {t('Activate product')}
            </Typography>
          </View>


        </View>

        <View style={styles.buttonContainer}>
          <Button
            title={t('Cancel')}
            onPress={handleCancel}
            variant="outline"
            style={styles.cancelButton}
          />
          <Button
            title={isLoading ? t('Saving...') : t('Add Variant')}
            onPress={handleSave}
            loading={isLoading}
            disabled={!variantName.trim() || !price.trim() || isLoading}
            style={styles.saveButton}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    color: theme.colors.gray[900],
    marginBottom: 4,
    fontWeight: 'bold',
  },
  subtitle: {
    color: theme.colors.gray[700],
    fontWeight: 500,
  },
  form: {
    flex: 1,
  },
  label: {
    color: theme.colors.gray[900],
    marginBottom: 8,
    fontWeight: 600,
  },
  input: {
    marginBottom: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  cancelButton: {
    flex: 1,
  },
  saveButton: {
    flex: 1,
  },
  customSwitch: {
    padding: 2,
  },
  switchTrack: {
    width: 50, // Increased from 44 to 54
    height: 28, // Taller track
    borderRadius: 14,
    padding: 2,
  },
  switchThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
  },
});

export default VariantForm; 
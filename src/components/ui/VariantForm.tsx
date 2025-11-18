import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity, Animated, Alert } from 'react-native';
import Typography from './Typography';
import theme from '../../theme';
import { useTranslation } from 'react-i18next';
import Input from './Input';
import Button from './Button';
import { useDispatch } from 'react-redux';
import { closeSheet } from '../../redux/slices/common.slice';
import EnhancedFileUpload from './EnhancedFileUpload';
import { useCreateVariantMutation } from '../../redux/apis/product.api';
import ImageGalleryModal from './ImageGalleryModal';

interface DocumentFile {
  name: string;
  size: number;
  type: string;
  uri: string;
}

interface VariantFormProps {
  onSave?: (variant: any) => void;
  productId?: number;
  variantData?: any; // For edit mode - existing variant data
  isEditMode?: boolean; // Flag to indicate if this is edit mode
  isCopyMode?: boolean; // Flag to indicate if this is copy mode (don't call API directly)
}

const VariantForm: React.FC<VariantFormProps> = ({ onSave, productId, variantData, isEditMode = false, isCopyMode = false }) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const [createVariant, { isLoading: isCreating }] = useCreateVariantMutation();
  const [variantName, setVariantName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [stock, setStock] = useState('');
  const [tags, setTags] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [switchAnimation] = useState(new Animated.Value(isActive ? 1 : 0));
  const [selectedFile, setSelectedFile] = useState<DocumentFile[] | null>(null);
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [galleryVisible, setGalleryVisible] = useState(false);
  const [galleryInitialIndex, setGalleryInitialIndex] = useState(0);

  // Prefill form data when in edit mode
  useEffect(() => {
    console.log('🔵 VariantForm - useEffect triggered:', { isEditMode, variantData, isCopyMode });
    if (isEditMode && variantData) {
      console.log('🔵 VariantForm - Prefilling data:', variantData);
      console.log('🔵 VariantForm - variantName:', variantData.variantName || variantData.name);
      console.log('🔵 VariantForm - price:', variantData.price);
      console.log('🔵 VariantForm - description:', variantData.description);
      console.log('🔵 VariantForm - stock:', variantData.stock);
      console.log('🔵 VariantForm - tags:', variantData.tags);
      
      setVariantName(variantData.variantName || variantData.name || '');
      setPrice(variantData.price?.toString() || '');
      setDescription(variantData.description || '');
      setStock(variantData.stock?.toString() || '');
      setTags(variantData.tags ? (Array.isArray(variantData.tags) ? variantData.tags.join(', ') : variantData.tags) : '');
      setIsActive(variantData.isActive !== false);
      
      // Handle existing files if any
      if (variantData.variantFiles && variantData.variantFiles.length > 0) {
        const existingFiles = variantData.variantFiles.map((file: any) => ({
          name: file.name || 'existing-file',
          size: file.size || 0,
          type: file.type || 'image/jpeg',
          uri: file.url || file.uri,
        }));
        setSelectedFile(existingFiles);
      }
    }
  }, [isEditMode, isCopyMode, variantData]);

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
    console.log('🔄 VariantForm handleSave called');
    console.log('📊 Current state:', { isEditMode, isCopyMode, productId });

    if (!variantName.trim() || !price.trim()) {
      Alert.alert(t('products.error'), t('products.fillRequiredFields'));
      return;
    }

    // Prepare the updated variant data
    const updatedVariantData = {
      variantName: variantName.trim(),
      description: description.trim() || '',
      price: parseFloat(price) || 0,
      stock: parseInt(stock) || 0,
      tags: tags.trim() ? tags.split(',').map(tag => tag.trim()) : [],
      isActive: isActive,
      // Preserve original ID for copy operations
      ...(variantData?.id && { id: variantData.id }),
    };

    // Prepare files for FormData if selected
    let filesForUpload: any[] = [];
    if (selectedFile && selectedFile.length > 0) {
      filesForUpload = selectedFile.map(file => ({
        uri: file.uri,
        type: file.type,
        name: file.name,
      }));
    }

    const requestData = {
      ...updatedVariantData,
      files: filesForUpload,
      // Include variantId for update operations (only for non-copy mode)
      ...(isEditMode && !isCopyMode && variantData?.id && { variantId: variantData.id }),
    };

    console.log('🔵 VariantForm - Data being prepared:', {
      isEditMode,
      isCopyMode,
      variantId: requestData.variantId,
      variantName: requestData.variantName,
      description: requestData.description,
      price: requestData.price,
      stock: requestData.stock,
      tags: requestData.tags,
      hasFiles: !!(requestData.files && requestData.files.length > 0),
      fileCount: requestData.files.length,
    });

    // If in copy mode, just update local state and close form
    if (isCopyMode) {
      console.log('📝 Copy mode: Updating local state only');
      onSave?.(updatedVariantData);
      dispatch(closeSheet());
      return;
    }

    // For non-copy mode, call the API
    if (!productId) {
      Alert.alert(t('products.error'), t('products.productIdRequired'));
      return;
    }

    try {
      console.log('📝 Non-copy mode: Calling API');
      const result = await createVariant({
        productId,
        data: requestData,
      }).unwrap();

      if (result.s.s) {
        // Success
        console.log("✅ Variant API call successful:", requestData);
        onSave?.(requestData);
        dispatch(closeSheet());
      } else {
        Alert.alert(t('products.error'), result.s.m || (isEditMode ? t('products.failedToUpdateVariant') : t('products.failedToCreateVariant')));
      }
    } catch (error: any) {
      console.error(`❌ Error ${isEditMode ? 'updating' : 'creating'} variant:`, error);
      Alert.alert(t('products.error'), error?.data?.s?.m || (isEditMode ? t('products.failedToUpdateVariant') : t('products.failedToCreateVariant')));
    }
  };

  const handleCancel = () => {
    dispatch(closeSheet());
  };

  const handleImagePress = () => {
    if (!selectedFile || selectedFile.length === 0) return;
    
    // Collect all image URLs from selected files
    const imageUrls: string[] = [];
    selectedFile.forEach((file) => {
      // Check if file is an image (either by type or by checking if it's a URL)
      if (file.type?.startsWith('image/') || file.uri) {
        imageUrls.push(file.uri);
      }
    });

    if (imageUrls.length > 0) {
      // Set initial index to 0 (first image)
      setGalleryInitialIndex(0);
      setGalleryImages(imageUrls);
      setGalleryVisible(true);
    }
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
            {isEditMode ? t('products.editVariant') : t('products.addNewVariant')}
          </Typography>
        </View>

        <View style={styles.form}>
          <Typography variant="textSm" style={styles.label}>
            {t('products.variantName')} *
          </Typography>
          <Input
            disabled={isCopyMode}
            value={variantName}
            onChangeText={setVariantName}
            placeholder={t('products.enterVariantName')}
            style={styles.input}
          />

          <Typography variant="textSm" style={styles.label}>
            {t('products.description')}
          </Typography>
          <Input
          disabled={isCopyMode}
            value={description}
            onChangeText={setDescription}
            placeholder={t('products.enterDescription')}
            style={styles.input}
            multiline={true}
          />

          <Typography variant="textSm" style={styles.label}>
            {t('products.productImages')}
          </Typography>
          <EnhancedFileUpload
            onFileSelect={(files) => setSelectedFile(files)}
            maxSize={10}
            selectedFiles={selectedFile}
            onFileDelete={(index) => {
              const updatedFiles = selectedFile?.filter((_, i) => i !== index) || null;
              setSelectedFile(updatedFiles);
            }}
            isExistingFiles={isEditMode && variantData?.variantFiles?.length > 0}
            onImagePress={handleImagePress}
          />


          <Typography variant="textSm" style={[styles.label, { marginTop: 20 }]}>
            {t('products.price')}
          </Typography>
          <Input
            value={price}
            onChangeText={setPrice}
            placeholder={t('products.enterPrice')}
            keyboardType="numeric"
            style={styles.input}
          />

          <Typography variant="textSm" style={styles.label}>
            {t('products.stock')}
          </Typography>
          <Input
            value={stock}
            onChangeText={setStock}
            placeholder={t('products.enterStock')}
            keyboardType="numeric"
            style={styles.input}
          />


          <Typography variant="textSm" style={styles.label}>
            {t('products.tags')}
          </Typography>
          <Input
          disabled={isCopyMode}
            value={tags}
            onChangeText={setTags}
            placeholder={t('products.enterTagsSeparated')}
            style={styles.input}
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
              {t('products.activateProduct')}
            </Typography>
          </View>


        </View>

        <View style={styles.buttonContainer}>
          <Button
            title={t('products.cancel')}
            onPress={handleCancel}
            variant="outline"
            style={styles.cancelButton}
          />
          <Button
            title={isCreating ? t('products.saving') : (isEditMode ? t('products.updateVariant') : t('products.addVariant'))}
            onPress={handleSave}
            loading={isCreating}
            disabled={!variantName.trim() || !price.trim() || isCreating}
            style={styles.saveButton}
          />
        </View>
      </ScrollView>

      {/* Image Gallery Modal */}
      <ImageGalleryModal
        visible={galleryVisible}
        images={galleryImages}
        initialIndex={galleryInitialIndex}
        onClose={() => setGalleryVisible(false)}
      />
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
import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import Typography from '../ui/Typography';
import Input from '../ui/Input';
import Button from '../ui/Button';
import EnhancedFileUpload from '../ui/EnhancedFileUpload';
import ImageGalleryModal from '../ui/ImageGalleryModal';
import { ComboFormData } from '../../screens/CreateComboScreen';
import theme from '../../theme';

interface ComboDetailsStepProps {
  formData: ComboFormData;
  updateFormData: (updates: Partial<ComboFormData>) => void;
  onNext: () => void;
}

const ComboDetailsStep: React.FC<ComboDetailsStepProps> = ({
  formData,
  updateFormData,
  onNext,
}) => {
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [galleryVisible, setGalleryVisible] = useState(false);
  const [galleryInitialIndex, setGalleryInitialIndex] = useState(0);

  const handleFileSelect = (files: any[]) => {
    updateFormData({ comboImages: files.length > 0 ? files : null });
  };

  const handleFileDelete = (index: number) => {
    const updatedFiles = formData.comboImages?.filter((_, i) => i !== index) || null;
    updateFormData({ comboImages: updatedFiles && updatedFiles.length > 0 ? updatedFiles : null });
  };

  const handleImagePress = () => {
    if (!formData.comboImages || formData.comboImages.length === 0) return;
    
    // Collect all image URLs from selected files
    const imageUrls: string[] = [];
    formData.comboImages.forEach((file) => {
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

  const handleNext = () => {
    if (!formData.comboName.trim()) {
      Alert.alert('Error', 'Please enter a combo name');
      return;
    }
    if (!formData.description.trim()) {
      Alert.alert('Error', 'Please enter a combo description');
      return;
    }
    onNext();
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Combo Name */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            Name
          </Typography>
          <Input
            value={formData.comboName}
            onChangeText={(text) => updateFormData({ comboName: text })}
            placeholder="Enter a combo name"
            style={styles.input}
          />
        </View>

        {/* Description */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            Description
          </Typography>
          <Input
            value={formData.description}
            onChangeText={(text) => updateFormData({ description: text })}
            placeholder="Enter a combo description..."
            multiline
            style={styles.textAreaInput}
          />
        </View>

        {/* Image Upload */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            Upload combo images (Optional)
          </Typography>
          
          <EnhancedFileUpload
            onFileSelect={handleFileSelect}
            selectedFiles={formData.comboImages || null}
            onFileDelete={handleFileDelete}
            maxSize={10}
            allowedTypes={['image/jpeg', 'image/jpg', 'image/png']}
            onImagePress={handleImagePress}
          />

          {/* <Typography variant="textXs" style={styles.helpText}>
            Current images are auto generated from the products, however you can reupload to replace them
          </Typography> */}
        </View>
      </ScrollView>

      {/* Navigation Buttons - Fixed at bottom */}
      <View style={styles.buttonContainer}>
        <View style={styles.buttonRow}>
          <Button
            title="Cancel"
            onPress={() => {}}
            variant="outline"
            style={styles.button}
          />
          {/* <Button
            title="Previous"
            onPress={() => {}}
            variant="outline"
            style={styles.button}
            disabled
          /> */}
          <Button
            title="Next"
            onPress={handleNext}
            style={styles.button}
          />
        </View>
      </View>

      {/* Image Gallery Modal */}
      <ImageGalleryModal
        visible={galleryVisible}
        images={galleryImages}
        initialIndex={galleryInitialIndex}
        onClose={() => setGalleryVisible(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flex: 1,
    padding: 20,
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
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  textAreaInput: {
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    height: 100,
    textAlignVertical: 'top',
  },
  helpText: {
    color: theme.colors.gray[500],
    fontStyle: 'italic',
    marginTop: 8,
  },
  buttonContainer: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[100],
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  button: {
    flex: 1,
  },
});

export default ComboDetailsStep;

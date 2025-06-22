import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import Typography from '../ui/Typography';
import { ProductCategory } from '../../types/onboarding';
import Logo1 from '../../assets/icons/Logo1';
import theme from '../../theme';
import { useTranslation } from 'react-i18next';
import Button from '../ui/Button';
import FileUpload from '../ui/FileUpload';
import { useUploadLicenseMutation } from '../../redux/apis/onboarding.api';

interface DocumentFile {
  name: string;
  size: number;
  type: string;
  uri: string;
}

const ProductLicenseForm: React.FC = () => {
  const { t } = useTranslation();
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState<DocumentFile[] | null>(null);
  const [uploadLicense, { isLoading }] = useUploadLicenseMutation();

  const handleFileSelect = (file: DocumentFile[]) => {
    setSelectedFile(file);
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 500);
  };

  const handleFileDelete = () => {
    setSelectedFile(null);
    setUploadProgress(0);
  };

  const handleSubmit = async () => {
    if (selectedFile && selectedFile.length > 0) {
      const file = selectedFile[0];
      try {
        const formData = new FormData();
        formData.append('license', {
          uri: file.uri,
          type: file.type || 'image/png',
          name: file.name || 'license.png',
        });

        await uploadLicense(formData).unwrap();
      } catch (error) {
        console.error('Failed to upload license:', error);
      }
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, paddingHorizontal:6 }}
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
                  Step 02/06
                </Typography>
              </View>
            }
          </View>

          <Typography variant="displayMd" style={styles.title}>
            {t('Please upload')}{"\n"}
            <Typography variant="displayMd" fontFamily="geist" style={styles.bold}>
              {t('your license')}
            </Typography>
          </Typography>
          <Typography variant="textSm" style={styles.subtitle}>
            {t('This helps build trust with buyers and keeps your shop verified')}
          </Typography>

          <View style={styles.uploadContainer}>
            <FileUpload
              onFileSelect={handleFileSelect}
              maxSize={10}
              uploadProgress={uploadProgress}
              selectedFile={selectedFile}
              onFileDelete={handleFileDelete}
            />
          </View>
          
          <View style={styles.buttonContainer}>
            <Button
              onPress={handleSubmit}
              title={isLoading ? 'Uploading...' : t('Next')}
              disabled={!selectedFile || uploadProgress < 100 || isLoading}
              loading={isLoading}
            />
          </View>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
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
    fontWeight: '500'
  },
  title: {
    color: theme.colors.gray[900],
    marginBottom: 4,
    fontWeight: 'bold'
  },
  subtitle: {
    color: theme.colors.gray[700],
    marginBottom: 12,
    fontWeight: '500',
  },
  bold: {
    fontWeight: 'bold',
  },
  uploadContainer: {
    marginTop: 24,
  },
  buttonContainer: {
    paddingVertical: 16,
    backgroundColor: 'white',
    marginTop: 'auto',
  }
});

export default ProductLicenseForm; 
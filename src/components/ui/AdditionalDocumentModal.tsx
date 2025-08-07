import React, { useState } from 'react';
import { View, StyleSheet, Modal, TouchableOpacity, TouchableWithoutFeedback, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import Typography from './Typography';
import Input from './Input';
import FileUpload from './FileUpload';
import Button from './Button';
import theme from '../../theme';
import { useTranslation } from 'react-i18next';

interface DocumentFile {
  name: string;
  size: number;
  type: string;
  uri: string;
}

interface AdditionalDocumentModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (documentName: string, file: DocumentFile[]) => void;
  category: string;
}

const AdditionalDocumentModal: React.FC<AdditionalDocumentModalProps> = ({
  visible,
  onClose,
  onSave,
  category,
}) => {
  const [documentName, setDocumentName] = useState('');
  const [selectedFile, setSelectedFile] = useState<DocumentFile[] | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const { t } = useTranslation();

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

  const handleSave = () => {
    if (documentName.trim() && selectedFile && selectedFile.length > 0) {
      onSave(documentName.trim(), selectedFile);
      setDocumentName('');
      setSelectedFile(null);
      setUploadProgress(0);
      onClose();
    }
  };

  const isFormValid = documentName.trim() !== '' && selectedFile && selectedFile.length > 0 && uploadProgress >= 100;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback>
            <View style={styles.modalContent}>
              <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
              >
                <ScrollView
                  contentContainerStyle={styles.scrollContent}
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                >
                  <View style={styles.header}>
                    <Typography variant="textXl" style={styles.title}>
                      {t('categories.addAdditionalDocument')}
                    </Typography>
                  </View>

                  <View style={styles.form}>
                    <Typography variant="textSm" style={styles.label}>
                      {t('categories.documentName')} *
                    </Typography>
                    <Input
                      value={documentName}
                      onChangeText={setDocumentName}
                      placeholder={t('categories.enterDocumentName')}
                      style={styles.input}
                    />

                    <Typography variant="textSm" style={styles.label}>
                      {t('categories.uploadDocument')} *
                    </Typography>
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
                      title={t('categories.cancel')}
                      onPress={onClose}
                      variant="outline"
                      style={styles.cancelButton}
                    />
                    <Button
                      title={t('categories.save')}
                      onPress={handleSave}
                      disabled={!isFormValid}
                      style={styles.saveButton}
                    />
                  </View>
                </ScrollView>
              </KeyboardAvoidingView>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '60%',
    minHeight: '50%',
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
});

export default AdditionalDocumentModal; 
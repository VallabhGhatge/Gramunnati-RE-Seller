import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import Typography from '../ui/Typography';
import { ProductCategory, CategoryDocuments, DocumentFile } from '../../types/onboarding';
import Logo1 from '../../assets/icons/Logo1';
import theme from '../../theme';
import { useTranslation } from 'react-i18next';
import LanguageCheckButton from '../common/LanguageCheckButton';
import Button from '../ui/Button';
import { useSaveCategoriesMutation, useUploadCertificateMutation } from '../../redux/apis/onboarding.api';
import FileUpload from '../ui/FileUpload';
import DownArrow from '../../assets/icons/DownArrow';
import { useDispatch } from 'react-redux';
import { openSheet } from '../../redux/slices/common.slice';
import { SheetContentType } from '../../types/sheet-content.type';

interface CategoriesFormProps {
  onSubmit: (categories: ProductCategory[]) => void;
}

export const productCategories: { key: string; label: string; description: string }[] = [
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
  const dispatch = useDispatch();
  const [step, setStep] = useState<'select' | 'upload'>('select');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [categoryDocuments, setCategoryDocuments] = useState<CategoryDocuments[]>([]);
  const [currentCategory, setCurrentCategory] = useState<string>('');
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [saveCategories, { isLoading: isSaving }] = useSaveCategoriesMutation();
  const [uploadCertificate, { isLoading: isUploading }] = useUploadCertificateMutation();
  const { t } = useTranslation();

  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const toggleCategoryExpansion = (category: string) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(category)) {
        newSet.delete(category);
      } else {
        newSet.add(category);
      }
      return newSet;
    });
  };

  const handleNext = () => {
    if (selectedCategories.length > 0) {
      const initialCategoryDocuments: CategoryDocuments[] = selectedCategories.map(category => ({
        category,
        governmentCertificate: undefined,
        additionalDocuments: [],
      }));
      setCategoryDocuments(initialCategoryDocuments);
      setExpandedCategories(new Set(selectedCategories));
      setStep('upload');
    }
  };

  const handleGovernmentCertificateUpload = async (category: string, file: DocumentFile[]) => {
    if (!file || file.length === 0) return;

    try {
      const fileExtension = file[0].type === 'application/pdf' ? '.pdf' : 
                           file[0].type?.includes('image') ? (file[0].type.includes('jpeg') || file[0].type.includes('jpg') ? '.jpg' : '.png') : '.pdf';
      const standardizedFileName = `${category.toLowerCase()}_government_certificate${fileExtension}`;
      
      const formData = new FormData();
      formData.append('name', `${category} Certificate`);
      formData.append('type', 'GOVERNMENT_CERTIFICATE');
      formData.append('category', category);
      formData.append('file', {
        uri: file[0].uri,
        type: file[0].type || 'application/pdf',
        name: standardizedFileName,
      } as any);

      const response = await uploadCertificate(formData).unwrap();
      const certificateId = response.r.data.id;

      setCategoryDocuments(prev => 
        prev.map(doc => 
          doc.category === category 
            ? { 
                ...doc, 
                governmentCertificate: {
                  file: file[0],
                  uploadProgress: 100,
                  certificateId
                }
              }
            : doc
        )
      );
    } catch (err) {
      console.error('Failed to upload government certificate:', err);
    }
  };

  const handleAdditionalDocument = (category: string) => {
    setCurrentCategory(category);
    dispatch(openSheet({
      contentType: SheetContentType.DOCUMENT_UPLOAD,
      contentProps: {
        category,
        onFileSelect: handleSaveAdditionalDocument,
      },
      config: {
        height: 'medium',
      }
    }));
  };

  const handleSaveAdditionalDocument = async (documentName: string, file: DocumentFile[]) => {
    if (!file || file.length === 0) return;

    try {
      const fileExtension = file[0].type === 'application/pdf' ? '.pdf' : 
                           file[0].type?.includes('image') ? (file[0].type.includes('jpeg') || file[0].type.includes('jpg') ? '.jpg' : '.png') : '.pdf';
      const standardizedFileName = documentName.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '') + fileExtension;
      
      const formData = new FormData();
      formData.append('name', documentName);
      formData.append('type', 'PRODUCT_CERTIFICATE');
      formData.append('category', currentCategory);
      formData.append('file', {
        uri: file[0].uri,
        type: file[0].type || 'application/pdf',
        name: standardizedFileName,
      } as any);

      const response = await uploadCertificate(formData).unwrap();
      const certificateId = response.r.data.id;

      setCategoryDocuments(prev => 
        prev.map(doc => 
          doc.category === currentCategory 
            ? { 
                ...doc, 
                additionalDocuments: [
                  ...doc.additionalDocuments,
                  {
                    name: documentName,
                    file: file[0],
                    uploadProgress: 100,
                    certificateId
                  }
                ]
              }
            : doc
        )
      );
    } catch (err) {
      console.error('Failed to upload additional document:', err);
    }
  };

  const handleSubmit = async () => {
    try {
      const categoriesData = categoryDocuments.map(doc => ({
        category: doc.category,
        governmentCertificateId: doc.governmentCertificate?.certificateId,
        productCertificateIds: doc.additionalDocuments.map(d => d.certificateId).filter(Boolean) as number[],
      }));

      await saveCategories({ r: { categories: categoriesData } }).unwrap();
    } catch (err) {
      console.error('Failed to save categories:', err);
    }
  };

  const isUploadStepValid = categoryDocuments.every(doc => doc.governmentCertificate?.certificateId);

  const renderSelectStep = () => (
    <>
      <Typography variant="displayMd" style={styles.title}>
        {t('categories.chooseWhat')}{"\n"}
        <Typography variant="displayMd" fontFamily="geist" style={styles.bold}>
          {t('categories.youSell')}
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
    </>
  );

    const renderUploadStep = () => (
    <>
      <Typography variant="displayMd" style={styles.title}>
        {t('categories.uploadCertificates')}{"\n"}
        <Typography variant="displayMd" fontFamily="geist" style={styles.bold}>
          {t('categories.forYourProducts')}
        </Typography>
      </Typography>
      <Typography variant="textSm" style={styles.subtitle}>
        {t('categories.uploadGovernmentCertificates')}
      </Typography>

      <View style={{ marginTop: 12 }}>
        {categoryDocuments.map((categoryDoc) => (
          <View key={categoryDoc.category} style={styles.categorySection}>
            <TouchableOpacity
              style={styles.categoryHeader}
              onPress={() => toggleCategoryExpansion(categoryDoc.category)}
            >
              <Typography variant="textMd" style={styles.categoryTitle}>
                {productCategories.find(cat => cat.key === categoryDoc.category)?.label}
              </Typography>
              <DownArrow
                style={[
                  styles.expandIcon,
                  { transform: [{ rotate: expandedCategories.has(categoryDoc.category) ? '180deg' : '0deg' }] }
                ]}
              />
            </TouchableOpacity>
            
            {expandedCategories.has(categoryDoc.category) && (
              <View style={styles.categoryContent}>
                {/* Government Certificate */}
                <Typography variant="textSm" style={styles.documentLabel}>
                  {t('categories.governmentCertificate')} *
                </Typography>
                <FileUpload
                  onFileSelect={(file) => handleGovernmentCertificateUpload(categoryDoc.category, file)}
                  maxSize={10}
                  uploadProgress={categoryDoc.governmentCertificate?.uploadProgress || 0}
                  selectedFile={categoryDoc.governmentCertificate?.file ? [categoryDoc.governmentCertificate.file] : null}
                  onFileDelete={() => {
                    setCategoryDocuments(prev => 
                      prev.map(doc => 
                        doc.category === categoryDoc.category 
                          ? { ...doc, governmentCertificate: undefined }
                          : doc
                      )
                    );
                  }}
                />

                {/* Additional Documents */}
                {categoryDoc.additionalDocuments.map((doc, index) => (
                  <View key={index} style={styles.additionalDocument}>
                    <Typography variant="textSm" style={styles.documentLabel}>
                      {doc.name}
                    </Typography>
                    <FileUpload
                      onFileSelect={() => {}} // Already uploaded
                      maxSize={10}
                      uploadProgress={doc.uploadProgress}
                      selectedFile={[doc.file]}
                      onFileDelete={() => {
                        setCategoryDocuments(prev => 
                          prev.map(catDoc => 
                            catDoc.category === categoryDoc.category 
                              ? { 
                                  ...catDoc, 
                                  additionalDocuments: catDoc.additionalDocuments.filter((_, i) => i !== index)
                                }
                              : catDoc
                          )
                        );
                      }}
                    />
                  </View>
                ))}

                {/* Add Additional Document Button */}
                  <Button
                  style={styles.addDocumentButton}
                  variant='outline'
                  title={t('categories.addAdditionalDocument')}
                  onPress={() => handleAdditionalDocument(categoryDoc.category)}
                  />
              </View>
            )}
          </View>
        ))}
      </View>
    </>
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1}}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      <View style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal:6}}>
            <Logo1 height={100} width={60} />
            {
              <View style={styles.stepStyle}>
                <Typography variant="textSm" style={styles.stepText}>
                  Step 03/05
                </Typography>
              </View>
            }
          </View>

          {step === 'select' ? renderSelectStep() : renderUploadStep()}
          
          {/* Buttons at end of content */}
          {step === 'select' ? (
            <View style={styles.buttonContainer}>
              <Button
                title={t('common.continue')}
                onPress={handleNext}
                disabled={selectedCategories.length === 0}
              />
            </View>
          ) : (
            <View style={styles.buttonContainer}>
              <Button
                title={t('categories.back')}
                onPress={() => setStep('select')}
                variant="outline"
                style={styles.backButton}
              />
              <Button
                title={isSaving ? t('categories.saving') : t('categories.continue')}
                onPress={handleSubmit}
                disabled={!isUploadStepValid || isSaving}
                loading={isSaving}
                style={styles.submitButton}
              />
            </View>
          )}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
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
    minHeight: '100%',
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
    fontWeight: 'bold',
    paddingHorizontal:6
  },
  subtitle: {
    color: theme.colors.gray[700],
    marginBottom: 12,
    fontWeight: 500,
     paddingHorizontal:6
  },
  bold: {
    fontWeight: 'bold',
  },
  buttonContainer: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    // backgroundColor: 'white',
    marginTop: 'auto',
    gap: 8,
    // borderTopWidth: 1,
    // borderTopColor: theme.colors.gray[200],
  },
  backButton: {
    flex: 1,
  },
  submitButton: {
    flex: 1,
  },
  categorySection: {
    marginBottom: 24,
    // padding: 16,
    backgroundColor: theme.colors.gray[50],
    borderRadius: 12,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#E9EAEB',
    marginBottom:8
  },
  categoryContent: {
    padding: 16,
    paddingTop: 0,
  },
  categoryTitle: {
    color: theme.colors.gray[900],
    fontWeight: 'bold',
    flex: 1,
  },
  expandIcon: {
    marginLeft: 10,
  },
  documentLabel: {
    color: theme.colors.gray[900],
    fontWeight: 600,
    marginBottom: 8,
  },
  additionalDocument: {
    marginTop: 16,
  },
  addDocumentButton: {
    marginTop: 16
  },
  addDocumentText: {
    color: theme.colors.primary[600],
    fontWeight: 600,
  },
});

export default CategoriesForm; 
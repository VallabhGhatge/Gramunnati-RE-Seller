import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import Typography from '../components/ui/Typography';
import theme from '../theme';
import BackIcon from '../assets/icons/BackIcon';
import { NavigationService } from '../utils/NavigationService';
import { SafeAreaView } from 'react-native-safe-area-context';
import LanguageCheckButton from '../components/common/LanguageCheckButton';
import Button from '../components/ui/Button';
import { useSaveCategoriesMutation, useUploadCertificateMutation, useGetProductCategoriesQuery, useGetMyCategoriesQuery } from '../redux/apis/onboarding.api';
import FileUpload from '../components/ui/FileUpload';
import DownArrow from '../assets/icons/DownArrow';
import { useDispatch } from 'react-redux';
import { openSheet } from '../redux/slices/common.slice';
import { SheetContentType } from '../types/sheet-content.type';
import { DocumentFile } from '../types/onboarding';

// Helper function to format category name
const formatCategoryName = (name: string): string => {
  return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
};

interface CategoryDocuments {
  category: string;
  governmentCertificate?: {
    file: DocumentFile;
    uploadProgress: number;
    certificateId?: number;
  };
  additionalDocuments: Array<{
    name: string;
    file: DocumentFile;
    uploadProgress: number;
    certificateId?: number;
  }>;
}

const AddCategoryScreen = () => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const [step, setStep] = useState<'select' | 'upload'>('select');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [categoryDocuments, setCategoryDocuments] = useState<CategoryDocuments[]>([]);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [saveCategories, { isLoading: isSaving }] = useSaveCategoriesMutation();
  const [uploadCertificate, { isLoading: isUploading }] = useUploadCertificateMutation();

  // Fetch available categories
  const { data: categoriesResponse, isLoading: isLoadingCategories } = useGetProductCategoriesQuery();
  
  // Fetch user's existing categories
  const { data: myCategoriesResponse } = useGetMyCategoriesQuery();
  const existingCategories = myCategoriesResponse?.r?.data?.map((cat: any) => cat.category) || [];

  // Transform API response to match component format
  const productCategories = categoriesResponse?.r?.data?.map(cat => ({
    key: cat.name,
    label: formatCategoryName(cat.name),
    description: `${formatCategoryName(cat.name)} products for your business`,
  })) || [];

  // Filter out already added categories and show only new ones
  const availableCategories = productCategories.filter(cat => !existingCategories.includes(cat.key));

  useEffect(() => {
    // Pre-select existing categories (they will be disabled)
    if (existingCategories.length > 0) {
      setSelectedCategories(existingCategories);
    }
  }, [existingCategories.length]);

  const toggleCategory = (category: string) => {
    // Don't allow toggling if category is already added
    if (existingCategories.includes(category)) {
      return;
    }
    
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
    // Only allow proceeding with new categories (not existing ones)
    const newCategories = selectedCategories.filter(cat => !existingCategories.includes(cat));
    
    if (newCategories.length > 0) {
      const initialCategoryDocuments: CategoryDocuments[] = newCategories.map(category => ({
        category,
        governmentCertificate: undefined,
        additionalDocuments: [],
      }));
      setCategoryDocuments(initialCategoryDocuments);
      setExpandedCategories(new Set(newCategories));
      setStep('upload');
    }
  };

  const handleGovernmentCertificateUpload = async (category: string, file: DocumentFile[]) => {
    if (!file || file.length === 0) return;

    // Prevent re-upload while a previous upload for this category is still in progress
    const currentDoc = categoryDocuments.find(doc => doc.category === category);
    if (currentDoc?.governmentCertificate && currentDoc.governmentCertificate.uploadProgress < 100) {
      return;
    }

    // Optimistically show the file with \"Uploading\" state
    setCategoryDocuments(prev =>
      prev.map(doc =>
        doc.category === category
          ? {
              ...doc,
              governmentCertificate: {
                file: file[0],
                uploadProgress: 0,
                certificateId: undefined,
              },
            }
          : doc,
      ),
    );

    try {
      const fileExtension =
        file[0].type === 'application/pdf'
          ? '.pdf'
          : file[0].type?.includes('image')
          ? file[0].type.includes('jpeg') || file[0].type.includes('jpg')
            ? '.jpg'
            : '.png'
          : '.pdf';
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

      // Mark upload as completed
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

      // Reset government certificate so user can retry
      setCategoryDocuments(prev =>
        prev.map(doc =>
          doc.category === category
            ? { 
                ...doc, 
                governmentCertificate: undefined,
              }
            : doc,
        ),
      );
    }
  };

  const handleAdditionalDocument = (category: string) => {
    // Create a closure that captures the category value
    const handleSaveAdditionalDocumentWithCategory = async (documentName: string, file: DocumentFile[]) => {
      if (!file || file.length === 0) return;

      // Optimistically add the document with \"Uploading\" state
      setCategoryDocuments(prev =>
        prev.map(doc =>
          doc.category === category
            ? {
                ...doc,
                additionalDocuments: [
                  ...doc.additionalDocuments,
                  {
                    name: documentName,
                    file: file[0],
                    uploadProgress: 0,
                    certificateId: undefined,
                  },
                ],
              }
            : doc,
        ),
      );

      try {
        const fileExtension = file[0].type === 'application/pdf' ? '.pdf' : 
                             file[0].type?.includes('image') ? (file[0].type.includes('jpeg') || file[0].type.includes('jpg') ? '.jpg' : '.png') : '.pdf';
        const standardizedFileName = documentName.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '') + fileExtension;
        
        const formData = new FormData();
        formData.append('name', documentName);
        formData.append('type', 'PRODUCT_CERTIFICATE');
        formData.append('category', category);
        formData.append('file', {
          uri: file[0].uri,
          type: file[0].type || 'application/pdf',
          name: standardizedFileName,
        } as any);

        const response = await uploadCertificate(formData).unwrap();
        const certificateId = response.r.data.id;

        // Mark this specific document as completed
        setCategoryDocuments(prev => 
          prev.map(doc => 
            doc.category === category 
              ? { 
                  ...doc, 
                  additionalDocuments: doc.additionalDocuments.map(additionalDoc =>
                    additionalDoc.name === documentName && !additionalDoc.certificateId
                      ? {
                          ...additionalDoc,
                          uploadProgress: 100,
                          certificateId,
                        }
                      : additionalDoc,
                  ),
                }
              : doc
          )
        );
      } catch (err) {
        console.error('Failed to upload additional document:', err);

        // Remove the optimistic entry so user can retry
        setCategoryDocuments(prev =>
          prev.map(doc =>
            doc.category === category
              ? { 
                  ...doc, 
                  additionalDocuments: doc.additionalDocuments.filter(
                    additionalDoc =>
                      !(
                        additionalDoc.name === documentName &&
                        !additionalDoc.certificateId &&
                        additionalDoc.file.uri === file[0].uri
                      ),
                  ),
                }
              : doc
          )
        );
      }
    };
    
    dispatch(openSheet({
      contentType: SheetContentType.DOCUMENT_UPLOAD,
      contentProps: {
        category,
        onFileSelect: handleSaveAdditionalDocumentWithCategory,
      },
      config: {
        height: 'medium',
      }
    }));
  };

  const handleSubmit = async () => {
    try {
      const categoriesData = categoryDocuments.map(doc => ({
        category: doc.category,
        governmentCertificateId: doc.governmentCertificate?.certificateId,
        productCertificateIds: doc.additionalDocuments.map(d => d.certificateId).filter(Boolean) as number[],
      }));

      await saveCategories({ r: { categories: categoriesData } }).unwrap();
      
      // Navigate back to CategoryLicenses screen
      NavigationService.goBack();
    } catch (err) {
      console.error('Failed to save categories:', err);
    }
  };

  const isUploadStepValid = categoryDocuments.every(doc => doc.governmentCertificate?.certificateId);

  const renderSelectStep = () => {
    // Separate existing and new categories
    const existingCats = productCategories.filter(cat => existingCategories.includes(cat.key));
    const newCats = productCategories.filter(cat => !existingCategories.includes(cat.key));

    return (
      <>
        {/* <Typography variant="displayMd" style={styles.title}>
          {t('categories.addNewCategory') || 'Add new category'}
        </Typography>
        <Typography variant="textSm" style={styles.subtitle}>
          {t('categories.selectCategoriesToAdd') || 'Select categories you want to add'}
        </Typography> */}

        <View style={{ marginTop: 24 }}>
          {isLoadingCategories ? (
            <Typography variant="textMd" style={styles.loadingText}>
              {t('common.loading') || 'Loading categories...'}
            </Typography>
          ) : (
            <>
              {/* Show existing categories as disabled */}
              {existingCats.length > 0 && (
                <>
                  <Typography variant="textSm" style={styles.sectionLabel}>
                    {t('categories.alreadyAdded') || 'Already added'}
                  </Typography>
                  {existingCats.map(cat => (
                    <View key={cat.key} style={styles.disabledCategory}>
                      <LanguageCheckButton
                        label={cat.label}
                        description={cat.description}
                        checked={true}
                        onPress={() => {}}
                      />
                      <View style={styles.disabledOverlay} />
                    </View>
                  ))}
                </>
              )}

              {/* Show new categories */}
              {newCats.length > 0 && (
                <>
                  {existingCats.length > 0 && (
                    <Typography variant="textSm" style={[styles.sectionLabel, { marginTop: 16 }]}>
                      {t('categories.availableToAdd') || 'Available to add'}
                    </Typography>
                  )}
                  {newCats.map(cat => (
                    <LanguageCheckButton
                      key={cat.key}
                      label={cat.label}
                      description={cat.description}
                      checked={selectedCategories.includes(cat.key)}
                      onPress={() => toggleCategory(cat.key)}
                    />
                  ))}
                </>
              )}

              {productCategories.length === 0 && (
                <Typography variant="textMd" style={styles.errorText}>
                  {t('categories.noCategoriesAvailable') || 'No categories available'}
                </Typography>
              )}
            </>
          )}
        </View>
      </>
    );
  };

  const renderUploadStep = () => (
    <>
      <Typography variant="displayMd" style={styles.title}>
        {t('categories.uploadCertificates') || 'Upload Certificates'}{"\n"}
        <Typography variant="displayMd" fontFamily="geist" style={styles.bold}>
          {t('categories.forYourProducts') || 'for your products'}
        </Typography>
      </Typography>
      <Typography variant="textSm" style={styles.subtitle}>
        {t('categories.uploadGovernmentCertificates') || 'Upload government certificates for verification'}
      </Typography>

      <View style={{ marginTop: 12 }}>
        {categoryDocuments.map((categoryDoc) => (
          <View key={categoryDoc.category} style={styles.categorySection}>
            <TouchableOpacity
              style={styles.categoryHeader}
              onPress={() => toggleCategoryExpansion(categoryDoc.category)}
            >
              <Typography variant="textMd" style={styles.categoryTitle}>
                For {formatCategoryName(categoryDoc.category).toLowerCase()}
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
                  {t('categories.governmentCertificate') || 'Government Certificate'} *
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
                  title={t('categories.addAdditionalDocument') || 'Upload other document'}
                  onPress={() => handleAdditionalDocument(categoryDoc.category)}
                />
              </View>
            )}
          </View>
        ))}
      </View>
    </>
  );

  const newCategoriesSelected = selectedCategories.filter(cat => !existingCategories.includes(cat));

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => NavigationService.goBack()} style={styles.backButton}>
          <BackIcon color={theme.colors.gray[800]} size={24} />
        </TouchableOpacity>
        <Typography variant="displayXs" style={styles.headerTitle}>
          {t('categories.addNewCategory') || 'Add new category'}
        </Typography>
        <View style={styles.headerSpacer} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {step === 'select' ? renderSelectStep() : renderUploadStep()}
        </ScrollView>
        
        {/* Buttons fixed at bottom */}
        <SafeAreaView edges={['bottom']} style={styles.buttonContainerWrapper}>
          {step === 'select' ? (
            <View style={styles.buttonContainer}>
              <Button
                style={styles.continueButton}
                title={t('common.next') || 'Next'}
                onPress={handleNext}
                disabled={newCategoriesSelected.length === 0}
              />
            </View>
          ) : (
            <View style={styles.buttonContainer}>
              <Button
                title={t('categories.back') || 'Back'}
                onPress={() => setStep('select')}
                variant="outline"
                style={styles.backButtonStyle}
              />
              <Button
                title={isSaving ? (t('categories.saving') || 'Saving...') : (t('categories.continue') || 'Continue')}
                onPress={handleSubmit}
                disabled={!isUploadStepValid || isSaving}
                loading={isSaving}
                style={styles.submitButton}
              />
            </View>
          )}
        </SafeAreaView>
      </KeyboardAvoidingView>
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
    paddingTop: 12,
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
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  title: {
    color: theme.colors.gray[900],
    marginBottom: 4,
    fontWeight: 'bold',
    paddingHorizontal: 0,
    marginTop: 24,
  },
  subtitle: {
    color: theme.colors.gray[700],
    marginBottom: 12,
    fontWeight: 500,
    paddingHorizontal: 0,
  },
  bold: {
    fontWeight: 'bold',
  },
  buttonContainerWrapper: {
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[200],
  },
  buttonContainer: {
    flexDirection: 'row',
    paddingVertical: 16,
    paddingHorizontal: 16,
    gap: 8,
  },
  continueButton: {
    flex: 1,
  },
  backButtonStyle: {
    flex: 1,
  },
  submitButton: {
    flex: 1,
  },
  categorySection: {
    marginBottom: 24,
    backgroundColor: theme.colors.gray[50],
    borderRadius: 12,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#E9EAEB',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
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
    marginTop: 16,
  },
  loadingText: {
    color: theme.colors.gray[700],
    textAlign: 'center',
    paddingVertical: 24,
  },
  errorText: {
    color: '#EF4444',
    textAlign: 'center',
    paddingVertical: 24,
  },
  sectionLabel: {
    color: theme.colors.gray[700],
    fontWeight: '600',
    marginBottom: 8,
  },
  disabledCategory: {
    position: 'relative',
    marginBottom: 2,
  },
  disabledOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 8,
  },
});

export default AddCategoryScreen;


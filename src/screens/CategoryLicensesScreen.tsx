import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Linking, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useFocusEffect } from '@react-navigation/native';
import Typography from '../components/ui/Typography';
import theme from '../theme';
import BackIcon from '../assets/icons/BackIcon';
import { NavigationService } from '../utils/NavigationService';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGetMyCategoriesQuery } from '../redux/apis/onboarding.api';
import DownArrow from '../assets/icons/DownArrow';
import DocumentIcon from '../assets/icons/DocumentIcon';
import ViewIcon from '../components/icons/ViewIcon';
import Button from '../components/ui/Button';
import AlertCircleIcon from '../assets/icons/AlertCircleIcon';

// Helper function to format category name
const formatCategoryName = (name: string): string => {
  return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
};

const CategoryLicensesScreen = () => {
  const { t } = useTranslation();
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const { data: categoriesResponse, isLoading, refetch } = useGetMyCategoriesQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const categories = categoriesResponse?.r?.data || [];

  // Refetch categories when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      refetch();
    }, [refetch])
  );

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

  const handleDocumentPress = async (url: string) => {
    try {
      // Ensure URL has proper protocol
      let fileUrl = url.trim();
      if (!fileUrl.startsWith('http://') && !fileUrl.startsWith('https://')) {
        fileUrl = `https://${fileUrl}`;
      }
      
      // Try to open directly - canOpenURL can be unreliable
      await Linking.openURL(fileUrl);
    } catch (error: any) {
      console.error('Error viewing file:', error);
      Alert.alert(
        t('common.error') || 'Unable to Open File',
        t('categories.cannotOpenDocument') || 'Could not open the file. Please check your internet connection or try again later.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleAddNewCategory = () => {
    NavigationService.navigate('AddCategory');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACCEPTED':
        return theme.colors.success[600];
      case 'PENDING':
        return theme.colors.warning[600];
      case 'REJECTED':
        return theme.colors.error[600];
      default:
        return theme.colors.gray[600];
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'ACCEPTED':
        return t('categories.accepted') || 'Accepted';
      case 'PENDING':
        return t('categories.pending') || 'Pending';
      case 'REJECTED':
        return t('categories.rejected') || 'Rejected';
      default:
        return status;
    }
  };

  // Expand all categories by default
  React.useEffect(() => {
    if (categories.length > 0) {
      setExpandedCategories(new Set(categories.map((cat: { category: string }) => cat.category)));
    }
  }, [categories.length]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => NavigationService.goBack()} style={styles.backButton}>
          <BackIcon color={theme.colors.gray[800]} size={24} />
        </TouchableOpacity>
        <Typography variant="displayXs" style={styles.headerTitle}>
          {t('categories.categoryLicenses') || 'Category / Licenses'}
        </Typography>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Typography variant="textMd" style={styles.loadingText}>
              {t('common.loading') || 'Loading...'}
            </Typography>
          </View>
        ) : categories.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Typography variant="textMd" style={styles.emptyText}>
              {t('categories.noCategoriesFound') || 'No categories found'}
            </Typography>
          </View>
        ) : (
          <>
            {categories.map((categoryData: {
              category: string;
              status: string;
              documents?: {
                governmentCertificates?: Array<{
                  id: number;
                  url: string;
                  name: string;
                }>;
                productCertificates?: Array<{
                  id: number;
                  url: string;
                  name: string;
                }>;
              };
            }) => {
              const categoryName = formatCategoryName(categoryData.category);
              const isExpanded = expandedCategories.has(categoryData.category);
              const documents = categoryData.documents || {};
              const governmentCerts = documents.governmentCertificates || [];
              const productCerts = documents.productCertificates || [];
              const allDocuments = [...governmentCerts, ...productCerts];
              const isPending = categoryData.status === 'PENDING';

              return (
                <View key={categoryData.category} style={styles.categorySection}>
                  <TouchableOpacity
                    style={styles.categoryHeader}
                    onPress={() => toggleCategoryExpansion(categoryData.category)}
                  >
                    <Typography variant="textMd" style={styles.categoryTitle}>
                      For {categoryName.toLowerCase()}
                    </Typography>
                    <DownArrow
                      style={[
                        styles.expandIcon,
                        { transform: [{ rotate: isExpanded ? '180deg' : '0deg' }] }
                      ]}
                    />
                  </TouchableOpacity>

                  {isExpanded && (
                    <View style={styles.categoryContent}>
                      {isPending && (
                        <View style={styles.warningBanner}>
                          <AlertCircleIcon size={20} color={theme.colors.warning[600]} />
                          <Typography variant="textSm" style={styles.warningText}>
                            {t('categories.verificationInProgress') || 'Verification for pesticides is in progress'}
                          </Typography>
                        </View>
                      )}

                      {allDocuments.length === 0 ? (
                        <Typography variant="textSm" style={styles.noDocumentsText}>
                          {t('categories.noDocuments') || 'No documents uploaded'}
                        </Typography>
                      ) : (
                        <>
                          {governmentCerts.map((doc: any, index: number) => (
                            <View key={doc.id || index} style={styles.documentItem}>
                              <View style={styles.fileInfo}>
                                <DocumentIcon size={24} color={theme.colors.error[600]} />
                                <Typography variant="textSm" style={styles.documentName} numberOfLines={1}>
                                  {doc.name || 'Government Certificate'}
                                </Typography>
                              </View>
                              <View style={styles.fileActions}>
                                <TouchableOpacity 
                                  style={styles.actionButton}
                                  onPress={() => handleDocumentPress(doc.url)}
                                >
                                  <ViewIcon size={20} color={theme.colors.gray[600]} />
                                </TouchableOpacity>
                              </View>
                            </View>
                          ))}

                          {productCerts.map((doc: any, index: number) => (
                            <View key={doc.id || index} style={styles.documentItem}>
                              <View style={styles.fileInfo}>
                                <DocumentIcon size={24} color={theme.colors.error[600]} />
                                <Typography variant="textSm" style={styles.documentName} numberOfLines={1}>
                                  {doc.name || 'Product Certificate'}
                                </Typography>
                              </View>
                              <View style={styles.fileActions}>
                                <TouchableOpacity 
                                  style={styles.actionButton}
                                  onPress={() => handleDocumentPress(doc.url)}
                                >
                                  <ViewIcon size={20} color={theme.colors.gray[600]} />
                                </TouchableOpacity>
                              </View>
                            </View>
                          ))}
                        </>
                      )}
                    </View>
                  )}
                </View>
              );
            })}
          </>
        )}
      </ScrollView>

      {/* Add new category button */}
      <View style={styles.buttonContainer}>
        <Button
          title={t('categories.addNewCategory') || 'Add new category'}
          onPress={handleAddNewCategory}
          style={styles.addButton}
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
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  loadingContainer: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  loadingText: {
    color: theme.colors.gray[700],
  },
  emptyContainer: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  emptyText: {
    color: theme.colors.gray[700],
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
  categoryTitle: {
    color: theme.colors.gray[900],
    fontWeight: 'bold',
    flex: 1,
  },
  expandIcon: {
    marginLeft: 10,
  },
  categoryContent: {
    padding: 16,
    paddingTop: 8,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.warning[50],
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    gap: 8,
  },
  warningText: {
    color: theme.colors.warning[700],
    flex: 1,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    marginBottom: 8,
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  documentName: {
    color: theme.colors.gray[800],
    fontWeight: '500',
    flex: 1,
    marginLeft: 12,
  },
  fileActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    padding: 4,
    marginLeft: 8,
  },
  noDocumentsText: {
    color: theme.colors.gray[600],
    textAlign: 'center',
    paddingVertical: 16,
  },
  buttonContainer: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[200],
  },
  addButton: {
    backgroundColor: theme.colors.primary[600],
  },
});

export default CategoryLicensesScreen;


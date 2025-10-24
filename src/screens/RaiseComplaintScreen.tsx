import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import Typography from '../components/ui/Typography';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import FileUpload from '../components/ui/FileUpload';
import theme from '../theme';
import BackIcon from '../assets/icons/BackIcon';
import DocumentIcon from '../assets/icons/DocumentIcon';
import { NavigationService } from '../utils/NavigationService';
import { useCreateComplaintMutation } from '../redux/apis/complaint.api';
import { COMPLAINT_CATEGORIES, CreateComplaintRequest } from '../types/complaint.type';

interface DocumentFile {
  name: string;
  size: number;
  type: string;
  uri: string;
}

const RaiseComplaintScreen = () => {
  const { t } = useTranslation();
  const [createComplaint, { isLoading }] = useCreateComplaintMutation();
  
  const [formData, setFormData] = useState<CreateComplaintRequest>({
    ticketCategory: '',
    orderId: '',
    paymentId: '',
    description: '',
    complaintType: '',
    files: [],
  });

  const [selectedFiles, setSelectedFiles] = useState<DocumentFile[] | null>(null);
  const [errors, setErrors] = useState<Partial<CreateComplaintRequest>>({});

  const handleBack = () => {
    NavigationService.goBack();
  };

  const handleInputChange = (field: keyof CreateComplaintRequest, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleFileSelect = (files: DocumentFile[]) => {
    setSelectedFiles(files);
    setFormData(prev => ({ ...prev, files }));
  };

  const handleFileDelete = () => {
    setSelectedFiles(null);
    setFormData(prev => ({ ...prev, files: [] }));
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<CreateComplaintRequest> = {};

    if (!formData.ticketCategory) {
      newErrors.ticketCategory = t('profile.pleaseSelectTicketCategory');
    }
    if (!formData.orderId.trim()) {
      newErrors.orderId = t('profile.pleaseEnterOrderId');
    }
    if (!formData.paymentId.trim()) {
      newErrors.paymentId = t('profile.pleaseEnterPaymentId');
    }
    if (!formData.description.trim()) {
      newErrors.description = t('profile.pleaseEnterDescription');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      const result = await createComplaint(formData).unwrap();
      
      Alert.alert(
        t('profile.success'),
        t('profile.yourComplaintHasBeenSubmitted'),
        [
          {
            text: 'OK',
            onPress: () => {
              NavigationService.goBack();
            },
          },
        ]
      );
    } catch (error: any) {
      console.error('Error creating complaint:', error);
      Alert.alert(
        t('profile.error'),
        error?.data?.s?.m || t('profile.failedToSubmitComplaint'),
        [{ text: 'OK' }]
      );
    }
  };

  const categoryOptions = COMPLAINT_CATEGORIES.map(category => ({
    label: category,
    value: category,
  }));

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <BackIcon color={theme.colors.gray[800]} size={24} />
        </TouchableOpacity>
        <Typography variant='displayXs' style={styles.headerTitle}>
          {t('profile.raiseComplaintTitle')}
        </Typography>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Ticket Category */}
        <View style={styles.fieldContainer}>
          <Typography variant="textSm" style={styles.fieldLabel}>
            {t('profile.ticketCategory')}
          </Typography>
          <Input
            type="select"
            value={formData.ticketCategory}
            onSelect={(value) => handleInputChange('ticketCategory', value)}
            placeholder={t('profile.selectTicketCategory')}
            options={categoryOptions}
            error={errors.ticketCategory}
          />
        </View>

        {/* Order ID */}
        <View style={styles.fieldContainer}>
          <Typography variant="textSm" style={styles.fieldLabel}>
            {t('profile.orderId')}
          </Typography>
          <Input
            value={formData.orderId}
            onChangeText={(value) => handleInputChange('orderId', value)}
            placeholder={t('profile.enterOrderId')}
            error={errors.orderId}
          />
        </View>

        {/* Payment ID */}
        <View style={styles.fieldContainer}>
          <Typography variant="textSm" style={styles.fieldLabel}>
            {t('profile.paymentId')}
          </Typography>
          <Input
            value={formData.paymentId}
            onChangeText={(value) => handleInputChange('paymentId', value)}
            placeholder={t('profile.enterPaymentId')}
            error={errors.paymentId}
          />
        </View>

        {/* Description */}
        <View style={styles.fieldContainer}>
          <Typography variant="textSm" style={styles.fieldLabel}>
            {t('profile.description')}
          </Typography>
          <Input
            value={formData.description}
            onChangeText={(value) => handleInputChange('description', value)}
            placeholder={t('profile.describeYourComplaintInDetail')}
            multiline={true}
            error={errors.description}
          />
        </View>

        {/* Supporting Documents */}
        <View style={styles.fieldContainer}>
          <View style={styles.documentHeader}>
            <DocumentIcon size={20} color={theme.colors.primary[600]} />
            <Typography variant="textSm" style={styles.documentLabel}>
              {t('profile.supportingDocuments')}
            </Typography>
          </View>
          <Typography variant="textSm" style={styles.documentSubLabel}>
            {t('profile.pdfOrJpg')}
          </Typography>
          <FileUpload
            onFileSelect={handleFileSelect}
            selectedFile={selectedFiles}
            onFileDelete={handleFileDelete}
            maxSize={10}
            allowedTypes={['application/pdf', 'image/jpeg', 'image/jpg', 'image/png']}
          />
        </View>
      </ScrollView>

      {/* Continue Button */}
      <View style={styles.bottomContainer}>
        <Button
          title={t('profile.continue')}
          onPress={handleSubmit}
          loading={isLoading}
          style={styles.continueButton}
        />
      </View>
    </View>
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
    paddingTop: 60,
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
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  fieldContainer: {
    marginBottom: 20,
  },
  fieldLabel: {
    color: theme.colors.gray[800],
    fontWeight: '500',
    marginBottom: 8,
  },
  documentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  documentLabel: {
    color: theme.colors.primary[600],
    fontWeight: '500',
    marginLeft: 8,
  },
  documentSubLabel: {
    color: theme.colors.gray[500],
    marginBottom: 12,
  },
  bottomContainer: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[100],
  },
  continueButton: {
    backgroundColor: theme.colors.primary[600],
    borderRadius: 12,
    paddingVertical: 16,
  },
});

export default RaiseComplaintScreen;

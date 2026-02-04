import { View, Text, KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native'
import React, { useState, useEffect } from 'react'
import Logo1 from '../../assets/icons/Logo1'
import Typography from '../ui/Typography'
import Button from '../ui/Button'
import theme from '../../theme'
import { useTranslation } from 'react-i18next'
import Input from '../ui/Input'
import FileUpload from '../ui/FileUpload'
import { useSaveBusinessDetailsMutation } from '../../redux/apis/onboarding.api'
import { OnboardingStepResponse } from '../../types/onboarding'

interface DocumentFile {
    name: string;
    size: number;
    type: string;
    uri: string;
}

interface FieldErrors {
    udyogAadhar?: string;
    gstNumber?: string;
    udyogAadharCertificate?: string;
    gstCertificate?: string;
}

// Validation functions
const validateUdyogAadhar = (value: string): string | null => {
    if (!value.trim()) {
        return 'Udyog Aadhar is required';
    }
    if (!/^\d{12}$/.test(value)) {
        return 'Udyog Aadhar must be exactly 12 digits';
    }
    return null;
};

const validateGSTNumber = (value: string): string | null => {
    if (!value.trim()) {
        return 'GST number is required';
    }
    // GST format: 2 digits for state code + 10 digits for PAN + 1 digit for entity + 1 digit for check sum
    if (!/^\d{2}[A-Z]{5}\d{4}[A-Z]{1}\d{1}[Z]{1}[A-Z\d]{1}$/.test(value.toUpperCase())) {
        return 'Please enter a valid GST number (e.g., 27AAPFU0939F1Z5)';
    }
    return null;
};

interface ProductBusinessInfoFormProps {
    stepData?: OnboardingStepResponse['r']['data'];
    rejectionReason?: string;
    onStepComplete?: () => void;
}

const ProductBusinessInfoForm: React.FC<ProductBusinessInfoFormProps> = ({ stepData, rejectionReason, onStepComplete }) => {
    const [udyogAadhar, setUdyogAadhar] = useState("")
    const [gstNumber, setGstNumber] = useState("")
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
    const { t } = useTranslation();
    
    const [udyogAadharUploadProgress, setUdyogAadharUploadProgress] = useState(0);
    const [gstUploadProgress, setGstUploadProgress] = useState(0);
    const [selectedUdyogAadharFile, setSelectedUdyogAadharFile] = useState<DocumentFile[] | null>(null);
    const [selectedGstFile, setSelectedGstFile] = useState<DocumentFile[] | null>(null);
    
    const [saveBusinessDetails, { isLoading }] = useSaveBusinessDetailsMutation();

    // Prefill form data from stepData
    useEffect(() => {
        if (stepData?.productSeller) {
            if (stepData.productSeller.udyogAadhar) {
                setUdyogAadhar(stepData.productSeller.udyogAadhar);
            }
            if (stepData.productSeller.gstNumber) {
                setGstNumber(stepData.productSeller.gstNumber);
            }
        }
    }, [stepData]);

    const clearErrors = () => {
        setFieldErrors({});
    };

    const handleUdyogAadharChange = (text: string) => {
        // Only allow digits
        const numericValue = text.replace(/[^0-9]/g, '');
        setUdyogAadhar(numericValue);
        if (fieldErrors.udyogAadhar) {
            setFieldErrors(prev => ({ ...prev, udyogAadhar: undefined }));
        }
    };

    const handleGSTNumberChange = (text: string) => {
        const alphanumericValue = text.replace(/[^A-Za-z0-9]/g, '');
        setGstNumber(alphanumericValue);
        if (fieldErrors.gstNumber) {
            setFieldErrors(prev => ({ ...prev, gstNumber: undefined }));
        }
    };

    const handleUdyogAadharBlur = () => {
        const error = validateUdyogAadhar(udyogAadhar);
        if (error) {
            setFieldErrors(prev => ({ ...prev, udyogAadhar: error }));
        } else {
            setFieldErrors(prev => ({ ...prev, udyogAadhar: undefined }));
        }
    };

    const handleGSTNumberBlur = () => {
        const error = gstNumber.trim() ? validateGSTNumber(gstNumber) : null;
        if (error) {
            setFieldErrors(prev => ({ ...prev, gstNumber: error }));
        } else {
            setFieldErrors(prev => ({ ...prev, gstNumber: undefined }));
        }
    };

    const handleUdyogAadharFileSelect = (file: DocumentFile[]) => {
        setSelectedUdyogAadharFile(file);
        setUdyogAadharUploadProgress(0);
        if (fieldErrors.udyogAadharCertificate) {
            setFieldErrors(prev => ({ ...prev, udyogAadharCertificate: undefined }));
        }
        const interval = setInterval(() => {
            setUdyogAadharUploadProgress((prev) => {
                if (prev >= 100) {
                    clearInterval(interval);
                    return 100;
                }
                return prev + 10;
            });
        }, 500);
    };

    const handleUdyogAadharFileDelete = () => {
        setSelectedUdyogAadharFile(null);
        setUdyogAadharUploadProgress(0);
    };

    const handleGstFileSelect = (file: DocumentFile[]) => {
        setSelectedGstFile(file);
        setGstUploadProgress(0);
        if (fieldErrors.gstCertificate) {
            setFieldErrors(prev => ({ ...prev, gstCertificate: undefined }));
        }
        const interval = setInterval(() => {
            setGstUploadProgress((prev) => {
                if (prev >= 100) {
                    clearInterval(interval);
                    return 100;
                }
                return prev + 10;
            });
        }, 500);
    };

    const handleGstFileDelete = () => {
        setSelectedGstFile(null);
        setGstUploadProgress(0);
    };

    const handleSubmit = async () => {
        clearErrors();
        const validationErrors: FieldErrors = {};
        
        const udyogError = validateUdyogAadhar(udyogAadhar);
        if (udyogError) {
            validationErrors.udyogAadhar = udyogError;
        }
        
        const gstError = gstNumber.trim() ? validateGSTNumber(gstNumber) : null;
        if (gstError) {
            validationErrors.gstNumber = gstError;
        }
        
        // udyogAadharCertificate is mandatory
        if (!selectedUdyogAadharFile || selectedUdyogAadharFile.length === 0) {
            validationErrors.udyogAadharCertificate = 'Udyog Aadhar certificate is required';
        }
        
        if (Object.keys(validationErrors).length > 0) {
            setFieldErrors(validationErrors);
            return;
        }

        try {
            const formData = new FormData();
            formData.append('udyogAadhar', udyogAadhar);
            if (gstNumber.trim()) {
                formData.append('gstNumber', gstNumber);
            }
            
            // udyogAadharCertificate is mandatory - validation ensures it exists
            const file = selectedUdyogAadharFile![0];
            const fileExtension = file.type === 'application/pdf' ? '.pdf' : 
                                 file.type?.includes('image') ? (file.type.includes('jpeg') || file.type.includes('jpg') ? '.jpg' : '.png') : '.pdf';
            formData.append('udyogAadharCertificate', {
                uri: file.uri,
                type: file.type || 'application/pdf',
                name: `udyog_aadhar_certificate${fileExtension}`,
            });
        
            // gstCertificate is optional
            if (selectedGstFile && selectedGstFile.length > 0) {
                const file = selectedGstFile[0];
                const fileExtension = file.type === 'application/pdf' ? '.pdf' : 
                                     file.type?.includes('image') ? (file.type.includes('jpeg') || file.type.includes('jpg') ? '.jpg' : '.png') : '.pdf';
                formData.append('gstCertificate', {
                    uri: file.uri,
                    type: file.type || 'application/pdf',
                    name: `gst_certificate${fileExtension}`,
                });
            }
            
            await saveBusinessDetails(formData).unwrap();
            console.log('Business details saved successfully');
            // Call onStepComplete if provided (for refill flow)
            if (onStepComplete) {
                onStepComplete();
            }
        } catch (err: any) {
            console.error('Failed to save business details:', err);
            
            if (err?.data?.s?.m?.errors) {
                const errors = err.data.s.m.errors;
                const newFieldErrors: FieldErrors = {};
                if (errors.udyogAadhar) {
                    newFieldErrors.udyogAadhar = errors.udyogAadhar[0];
                }
                if (errors.gstNumber) {
                    newFieldErrors.gstNumber = errors.gstNumber[0];
                }
                if (errors.udyogAadharCertificate) {
                    newFieldErrors.udyogAadharCertificate = errors.udyogAadharCertificate[0];
                }
                if (errors.gstCertificate) {
                    newFieldErrors.gstCertificate = errors.gstCertificate[0];
                }
                
                setFieldErrors(newFieldErrors);
            } else {
                setFieldErrors({
                    udyogAadhar: 'Something went wrong. Please try again.'
                });
            }
        }
    };

    // Check if all required fields are filled and valid
    // udyogAadharCertificate is mandatory, gstCertificate is optional
    const isFormValid = udyogAadhar.trim() !== '' &&
        !fieldErrors.udyogAadhar &&
        !fieldErrors.gstNumber &&
        !fieldErrors.udyogAadharCertificate &&
        !fieldErrors.gstCertificate &&
        // Udyog Aadhar certificate is mandatory
        selectedUdyogAadharFile && selectedUdyogAadharFile.length > 0 &&
        udyogAadharUploadProgress >= 100;

    return (
        <KeyboardAvoidingView
            style={{ flex: 1, paddingHorizontal:6 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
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
                                    Step 01/05
                                </Typography>
                            </View>
                        }
                    </View>

                    <Typography variant="displayMd" style={styles.title}>
                        {t('Tell us about ')}{"\n"}
                        <Typography variant="displayMd" fontFamily="geist" style={styles.bold}>
                            {t('your business')}
                        </Typography>
                    </Typography>
                    <Typography variant="textSm" style={styles.subtitle}>
                        {t('We just need a few quick details to confirm your business')}
                    </Typography>

                    {/* Show rejection reason if available */}
                    {rejectionReason && (
                        <View style={styles.rejectionBanner}>
                            <Typography variant="textSm" style={styles.rejectionText}>
                                {rejectionReason}
                            </Typography>
                        </View>
                    )}

                    <Typography variant="textSm" style={styles.label}>{t('Udyog aadhar')}</Typography>
                    <Input
                        value={udyogAadhar}
                        onChangeText={handleUdyogAadharChange}
                        placeholder={t('Enter your 12 digit udyam registration no.')}
                        style={styles.input}
                        error={fieldErrors.udyogAadhar}
                        onBlur={handleUdyogAadharBlur}
                        keyboardType="numeric"
                    />

                    <Typography variant="textSm" style={styles.fileUploadLabel}>{t('Upload udyog aadhar certificate')}</Typography>
                    <View style={styles.uploadContainer}>
                        <FileUpload
                            onFileSelect={handleUdyogAadharFileSelect}
                            maxSize={10}
                            uploadProgress={udyogAadharUploadProgress}
                            selectedFile={selectedUdyogAadharFile}
                            onFileDelete={handleUdyogAadharFileDelete}
                        />
                        {fieldErrors.udyogAadharCertificate && (
                            <Typography variant="textXs" style={styles.errorText}>
                                {fieldErrors.udyogAadharCertificate}
                            </Typography>
                        )}
                    </View>

                    <Typography variant="textSm" style={styles.label}>{t('GST number')} (Optional)</Typography>
                    <Input
                        value={gstNumber}
                        onChangeText={handleGSTNumberChange}
                        placeholder={t('Enter your 15 digit GSTIN')}
                        style={styles.input}
                        error={fieldErrors.gstNumber}
                        onBlur={handleGSTNumberBlur}
                        autoCapitalize="characters"
                    />

                    <Typography variant="textSm" style={styles.fileUploadLabel}>{t('Upload GST certificate')} (Optional)</Typography>
                    <View style={styles.uploadContainer}>
                        <FileUpload
                            onFileSelect={handleGstFileSelect}
                            maxSize={10}
                            uploadProgress={gstUploadProgress}
                            selectedFile={selectedGstFile}
                            onFileDelete={handleGstFileDelete}
                        />
                        {fieldErrors.gstCertificate && (
                            <Typography variant="textXs" style={styles.errorText}>
                                {fieldErrors.gstCertificate}
                            </Typography>
                        )}
                    </View>
                    
                    <View style={styles.buttonContainer}>
                        <Button
                            onPress={handleSubmit}
                            title={isLoading ? 'Saving...' : t('Next')}
                            loading={isLoading}
                            disabled={isLoading || !isFormValid}
                        />
                    </View>
                </ScrollView>
            </View>
        </KeyboardAvoidingView>
    )
}

export default ProductBusinessInfoForm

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
        marginTop: 4,
    },
    buttonContainer: {
        paddingVertical: 16,
        backgroundColor: 'white',
        marginTop: 'auto',
    },
    label: {
        color: theme.colors.gray[700],
        fontWeight: '500',
        marginBottom: 4,
        marginTop: 12,
    },
    fileUploadLabel:{
        color: theme.colors.gray[700],
        fontWeight: '500',
        marginTop: 12,
    },
    input: {
        width: '100%',
    },
    errorText: {
        color: theme.colors.error[500],
        marginTop: 4,
        marginBottom: 8,
        fontWeight: '500',
    },
    rejectionBanner: {
        backgroundColor: '#FEF3C7',
        borderLeftWidth: 4,
        borderLeftColor: '#B54708',
        padding: 12,
        borderRadius: 8,
        marginTop: 12,
        marginBottom: 8,
    },
    rejectionText: {
        color: '#B54708',
        fontWeight: '500',
    },
});
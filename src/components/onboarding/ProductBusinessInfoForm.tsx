import { View, Text, KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native'
import React, { useState } from 'react'
import Logo1 from '../../assets/icons/Logo1'
import Typography from '../ui/Typography'
import Button from '../ui/Button'
import theme from '../../theme'
import { useTranslation } from 'react-i18next'
import Input from '../ui/Input'
import FileUpload from '../ui/FileUpload'
import { useSaveBusinessDetailsMutation } from '../../redux/apis/onboarding.api'

interface DocumentFile {
    name: string;
    size: number;
    type: string;
    uri: string;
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

const ProductBusinessInfoForm: React.FC = () => {
    const [udyogAadhar, setUdyogAadhar] = useState("")
    const [gstNumber, setGstNumber] = useState("")
    const [udyogAadharError, setUdyogAadharError] = useState<string | undefined>(undefined)
    const [gstNumberError, setGstNumberError] = useState<string | undefined>(undefined)
    const { t } = useTranslation();
    const [uploadProgress, setUploadProgress] = useState(0);
    const [selectedFile, setSelectedFile] = useState<DocumentFile[] | null>(null);
    const [saveBusinessDetails, { isLoading }] = useSaveBusinessDetailsMutation();

    const handleUdyogAadharChange = (text: string) => {
        // Only allow digits
        const numericValue = text.replace(/[^0-9]/g, '');
        setUdyogAadhar(numericValue);
        // Clear error when user starts typing
        if (udyogAadharError) {
            setUdyogAadharError(undefined);
        }
    };

    const handleGSTNumberChange = (text: string) => {
        // Allow alphanumeric characters for GST
        const alphanumericValue = text.replace(/[^A-Za-z0-9]/g, '');
        setGstNumber(alphanumericValue);
        // Clear error when user starts typing
        if (gstNumberError) {
            setGstNumberError(undefined);
        }
    };

    const handleUdyogAadharBlur = () => {
        const error = validateUdyogAadhar(udyogAadhar);
        setUdyogAadharError(error || undefined);
    };

    const handleGSTNumberBlur = () => {
        const error = validateGSTNumber(gstNumber);
        setGstNumberError(error || undefined);
    };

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
        // Validate all fields before submission
        const udyogError = validateUdyogAadhar(udyogAadhar);
        const gstError = validateGSTNumber(gstNumber);
        
        setUdyogAadharError(udyogError || undefined);
        setGstNumberError(gstError || undefined);

        if (udyogError || gstError) {
            return; // Don't submit if there are validation errors
        }

        try {
            if (!selectedFile?.[0]) {
                return;
            }

            const formData = new FormData();
            formData.append('udyogAadhar', udyogAadhar);
            formData.append('gstNumber', gstNumber);
            formData.append('businessCertificate', {
                uri: selectedFile[0].uri,
                type: selectedFile[0].type,
                name: selectedFile[0].name,
            });
            await saveBusinessDetails(formData).unwrap();
        } catch (error) {
            console.error('Failed to save business details:', error);
        }
    };

    // Check if all required fields are filled and valid
    const isFormValid = udyogAadhar.trim() !== '' && 
                       gstNumber.trim() !== '' && 
                       selectedFile && selectedFile.length > 0 &&
                       !udyogAadharError &&
                       !gstNumberError;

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
                                    Step 03/06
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

                    <Typography variant="textSm" style={styles.label}>{t('Udyog aadhar')}</Typography>
                    <Input
                        value={udyogAadhar}
                        onChangeText={handleUdyogAadharChange}
                        placeholder={t('Enter your 12 digit udyam registration no.')}
                        style={styles.input}
                        error={udyogAadharError}
                        onBlur={handleUdyogAadharBlur}
                        keyboardType="numeric"
                    />

                    <Typography variant="textSm" style={styles.label}>{t('GST number')}</Typography>
                    <Input
                        value={gstNumber}
                        onChangeText={handleGSTNumberChange}
                        placeholder={t('Enter your 15 digit GSTIN')}
                        style={styles.input}
                        error={gstNumberError}
                        onBlur={handleGSTNumberBlur}
                        autoCapitalize="characters"
                    />

                    <Typography variant="textSm" style={styles.fileUploadLabel}>{t('Upload certificate')}</Typography>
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
                            title={isLoading ? 'Saving...' : t('Next')}
                            loading={isLoading}
                            disabled={isLoading || !isFormValid || !(uploadProgress>=100)}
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
});
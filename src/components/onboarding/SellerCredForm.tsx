import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import Typography from '../ui/Typography';
import { ProductCategory } from '../../types/onboarding';
import Logo1 from '../../assets/icons/Logo1';
import theme from '../../theme';
import { useTranslation } from 'react-i18next';
import LanguageCheckButton from '../common/LanguageCheckButton';
import Button from '../ui/Button';
import { useUploadServiceDocumentsMutation } from '../../redux/apis/onboarding.api';
import FileUpload from '../ui/FileUpload';

interface DocumentFile {
    name: string;
    size: number;
    type: string;
    uri: string;
}

interface SellerCredFormProps {
  rejectionReason?: string;
}

const SellerCredForm: React.FC<SellerCredFormProps> = ({ rejectionReason }) => {
    const [degreeUploadProgress, setDegreeUploadProgress] = useState(0);
    const [councilUploadProgress, setCouncilUploadProgress] = useState(0);
    const [degreeFile, setDegreeFile] = useState<DocumentFile[] | null>(null);
    const [councilFile, setCouncilFile] = useState<DocumentFile[] | null>(null);
    const { t } = useTranslation();
    const [uploadServiceDocuments, { isLoading }] = useUploadServiceDocumentsMutation();

    const handleSubmit = async () => {
        if (!degreeFile?.[0] || !councilFile?.[0]) {
            console.error('Both degree certificate and council certificate are required');
            return;
        }

        try {
            const formData = new FormData();
            
            // Add degree certificate
            formData.append('degreeCertificate', {
                uri: degreeFile[0].uri,
                type: degreeFile[0].type || 'image/png',
                name: degreeFile[0].name || 'degree_certificate.png',
            });

            // Add council certificate
            formData.append('councilCertificate', {
                uri: councilFile[0].uri,
                type: councilFile[0].type || 'image/png',
                name: councilFile[0].name || 'council_certificate.png',
            });

            await uploadServiceDocuments(formData).unwrap();
        } catch (err) {
            console.error('Failed to upload documents:', err);
        }
    }

    const handleDegreeFileSelect = (file: DocumentFile[]) => {
        setDegreeFile(file);
        setDegreeUploadProgress(0);
        const interval = setInterval(() => {
            setDegreeUploadProgress((prev) => {
                if (prev >= 100) {
                    clearInterval(interval);
                    return 100;
                }
                return prev + 10;
            });
        }, 500);
    };

    const handleDegreeFileDelete = () => {
        setDegreeFile(null);
        setDegreeUploadProgress(0);
    };

    const handleCouncilFileSelect = (file: DocumentFile[]) => {
        setCouncilFile(file);
        setCouncilUploadProgress(0);
        const interval = setInterval(() => {
            setCouncilUploadProgress((prev) => {
                if (prev >= 100) {
                    clearInterval(interval);
                    return 100;
                }
                return prev + 10;
            });
        }, 500);
    };

    const handleCouncilFileDelete = () => {
        setCouncilFile(null);
        setCouncilUploadProgress(0);
    };

    // Check if both files are uploaded and progress is complete
    const isFormValid = degreeFile && degreeFile.length > 0 && 
                       councilFile && councilFile.length > 0 &&
                       degreeUploadProgress >= 100 && 
                       councilUploadProgress >= 100;

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 , paddingHorizontal:6}}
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
                                    Step 01/04
                                </Typography>
                            </View>
                        }
                    </View>

                    <Typography variant="displayMd" style={styles.title}>
                        {t('Verify')}{"\n"}
                        <Typography variant="displayMd" fontFamily="geist" style={styles.bold}>
                            {t('your credentials')}
                        </Typography>
                    </Typography>
                    <Typography variant="textSm" style={styles.subtitle}>
                        {t('Upload required documents to begin your online practice')}
                    </Typography>

                    <Typography variant="textSm" style={styles.fileUploadLabel}>{t('Degree certificate (B.V.Sc. & A.H.)')}</Typography>
                    <View style={styles.uploadContainer}>
                        <FileUpload
                            onFileSelect={handleDegreeFileSelect}
                            maxSize={10}
                            uploadProgress={degreeUploadProgress}
                            selectedFile={degreeFile}
                            onFileDelete={handleDegreeFileDelete}
                        />
                    </View>

                    <Typography variant="textSm" style={styles.fileUploadLabel}>{t('Veterinary council registration certificate')}</Typography>
                    <View style={styles.uploadContainer}>
                        <FileUpload
                            onFileSelect={handleCouncilFileSelect}
                            maxSize={10}
                            uploadProgress={councilUploadProgress}
                            selectedFile={councilFile}
                            onFileDelete={handleCouncilFileDelete}
                        />
                    </View>

                    <View style={styles.buttonContainer}>
                        <Button
                            title={isLoading ? 'Uploading...' : 'Next'}
                            onPress={() => handleSubmit()}
                            loading={isLoading}
                            disabled={!isFormValid || isLoading}
                        />
                    </View>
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
        paddingBottom: 0,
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
        fontWeight: 'bold'
    },
    subtitle: {
        color: theme.colors.gray[700],
        marginBottom: 12,
        fontWeight: 500,
    },
    bold: {
        fontWeight: 'bold',
    },
    buttonContainer: {
        paddingVertical: 16,
        backgroundColor: 'white',
        marginTop: 'auto',
    },
    uploadContainer: {
        marginTop: 4,
        marginBottom: 12,
    },
    fileUploadLabel:{
        color: theme.colors.gray[700],
        fontWeight: '500',
        marginTop: 12,
    },
});

export default SellerCredForm; 
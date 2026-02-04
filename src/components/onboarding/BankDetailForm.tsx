import React, { useState, useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import Logo1 from '../../assets/icons/Logo1'
import Typography from '../ui/Typography'
import theme from '../../theme'
import { useTranslation } from 'react-i18next'
import Input from '../ui/Input'
import Button from '../ui/Button'
import FileUpload from '../ui/FileUpload'
import { useSaveBankDetailsMutation } from '../../redux/apis/onboarding.api'
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import { bankOptions } from '../../data/banks'
import { OnboardingStepResponse } from '../../types/onboarding'

interface BankDetailFormProps {
  sellerType: string;
  stepData?: OnboardingStepResponse['r']['data'];
  rejectionReason?: string;
  onStepComplete?: () => void;
}

function BankDetailForm({ sellerType, stepData, rejectionReason, onStepComplete }: BankDetailFormProps) {
  const { t } = useTranslation();
  const [holderName, setHolderName] = useState("")
  const [accountNo, setAccountNo] = useState("")
  const [ifsc, setIfsc] = useState("")
  const [bankName, setBankName] = useState("")
  const [holderNameError, setHolderNameError] = useState<string | undefined>()
  const [accountNoError, setAccountNoError] = useState<string | undefined>()
  const [ifscError, setIfscError] = useState<string | undefined>()
  const [bankNameError, setBankNameError] = useState<string | undefined>()
  const [cancelledChequeFile, setCancelledChequeFile] = useState<any>(null)
  const [cancelledChequeUploadProgress, setCancelledChequeUploadProgress] = useState(0)
  const [panCardFile, setPanCardFile] = useState<any>(null)
  const [panCardUploadProgress, setPanCardUploadProgress] = useState(0)
  const [saveBankDetails, { isLoading }] = useSaveBankDetailsMutation()

  // Prefill form data from stepData
  useEffect(() => {
    if (stepData?.bankDetails) {
      if (stepData.bankDetails.holderName) {
        setHolderName(stepData.bankDetails.holderName);
      }
      if (stepData.bankDetails.accountNo) {
        setAccountNo(stepData.bankDetails.accountNo);
      }
      if (stepData.bankDetails.ifsc) {
        setIfsc(stepData.bankDetails.ifsc);
      }
      if (stepData.bankDetails.bankName) {
        setBankName(stepData.bankDetails.bankName);
      }
    }
  }, [stepData])

  // Validation functions
  const validateAccountNo = (value: string) => {
    if (!value.trim()) return t('Account number is required');
    if (!/^[0-9]{9,18}$/.test(value)) return t('Account number must be 9-18 digits');
    return undefined;
  };
  const validateIfsc = (value: string) => {
    if (!value.trim()) return t('IFSC code is required');
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(value.toUpperCase())) return t('Invalid IFSC code');
    return undefined;
  };
  const validateHolderName = (value: string) => {
    if (!value.trim()) return t('Account holder name is required');
    return undefined;
  };
  const validateBankName = (value: string) => {
    if (!value.trim()) return t('Bank name is required');
    return undefined;
  };

  const isFormValid =
    !validateHolderName(holderName) &&
    !validateAccountNo(accountNo) &&
    !validateIfsc(ifsc) &&
    !validateBankName(bankName) &&
    cancelledChequeFile;

  const handleSubmit = async () => {
    // Validate all fields before submit
    const holderNameErr = validateHolderName(holderName);
    const accountNoErr = validateAccountNo(accountNo);
    const ifscErr = validateIfsc(ifsc);
    const bankNameErr = validateBankName(bankName);
    setHolderNameError(holderNameErr);
    setAccountNoError(accountNoErr);
    setIfscError(ifscErr);
    setBankNameError(bankNameErr);
    if (holderNameErr || accountNoErr || ifscErr || bankNameErr || !cancelledChequeFile) return;
    
    try {
      const formData = new FormData();
      formData.append('holderName', holderName);
      formData.append('accountNo', accountNo);
      formData.append('ifsc', ifsc.toUpperCase());
      formData.append('bankName', bankName);
      
      // Get file extension for cancelled cheque
      const cancelledChequeExtension = cancelledChequeFile.type === 'application/pdf' ? '.pdf' : 
                                       cancelledChequeFile.type?.includes('image') ? (cancelledChequeFile.type.includes('jpeg') || cancelledChequeFile.type.includes('jpg') ? '.jpg' : '.png') : '.pdf';
      
      formData.append('cancelledCheque', {
        uri: cancelledChequeFile.uri,
        type: cancelledChequeFile.type || 'application/pdf',
        name: `cancelled_cheque${cancelledChequeExtension}`,
      });

      // Add PAN card if provided (optional field)
      if (panCardFile) {
        const panCardExtension = panCardFile.type === 'application/pdf' ? '.pdf' : 
                                 panCardFile.type?.includes('image') ? (panCardFile.type.includes('jpeg') || panCardFile.type.includes('jpg') ? '.jpg' : '.png') : '.pdf';
        
        formData.append('panCard', {
          uri: panCardFile.uri,
          type: panCardFile.type || 'application/pdf',
          name: `pan_card${panCardExtension}`,
        });
      }

      await saveBankDetails({ formData, sellerType }).unwrap();
      // Call onStepComplete if provided (for refill flow)
      if (onStepComplete) {
        onStepComplete();
      }
    } catch (error) {
      console.error('Failed to save bank details:', error)
    }
  }

  const handleCancelledChequeSelect = (file: any[]) => {
    setCancelledChequeFile(file[0]);
    setCancelledChequeUploadProgress(0);
    const interval = setInterval(() => {
      setCancelledChequeUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 500);
  };

  const handleCancelledChequeDelete = () => {
    setCancelledChequeFile(null);
    setCancelledChequeUploadProgress(0);
  };

  const handlePanCardSelect = (file: any[]) => {
    setPanCardFile(file[0]);
    setPanCardUploadProgress(0);
    const interval = setInterval(() => {
      setPanCardUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 500);
  };

  const handlePanCardDelete = () => {
    setPanCardFile(null);
    setPanCardUploadProgress(0);
  };

  return (
    <View style={{ flex: 1 , paddingHorizontal:6}}>
      <KeyboardAwareScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        enableOnAndroid={true}
        extraScrollHeight={24}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Logo1 height={100} width={60} />
          <View style={styles.stepStyle}>
            <Typography variant="textSm" style={styles.stepText}>
             { sellerType === 'PRODUCT' ? 'Step 04/05' : 'Step 03/04'}
            </Typography>
          </View>
        </View>

        <Typography variant="displayMd" style={styles.title}>
          {t('Add your ')}{"\n"}
          <Typography variant="displayMd" fontFamily="geist" style={styles.bold}>
            {t('bank details')}
          </Typography>
        </Typography>
        <Typography variant="textSm" style={styles.subtitle}>
          {t('So we can send your payments on time, we need your correct bank account details')}
        </Typography>

        {/* Show rejection reason if available */}
        {rejectionReason && (
          <View style={styles.rejectionBanner}>
            <Typography variant="textSm" style={styles.rejectionText}>
              {rejectionReason}
            </Typography>
          </View>
        )}

        <Typography variant="textSm" style={styles.label}>{t('Account holder name')}</Typography>
        <Input
          value={holderName}
          onChangeText={text => {
            setHolderName(text);
            if (holderNameError) setHolderNameError(undefined);
          }}
          onBlur={() => setHolderNameError(validateHolderName(holderName))}
          placeholder={t('Enter your account holder name')}
          style={styles.input}
          error={holderNameError}
        />

        <Typography variant="textSm" style={styles.label}>{t('Account number')}</Typography>
        <Input
          value={accountNo}
          onChangeText={text => {
            setAccountNo(text.replace(/[^0-9]/g, ''));
            if (accountNoError) setAccountNoError(undefined);
          }}
          onBlur={() => setAccountNoError(validateAccountNo(accountNo))}
          placeholder={t('Enter your account number')}
          style={styles.input}
          error={accountNoError}
          keyboardType="numeric"
        />

        <Typography variant="textSm" style={styles.label}>{t('IFCS code')}</Typography>
        <Input
          value={ifsc}
          onChangeText={text => {
            setIfsc(text.toUpperCase());
            if (ifscError) setIfscError(undefined);
          }}
          onBlur={() => setIfscError(validateIfsc(ifsc))}
          placeholder={t('Enter your IFSC code')}
          style={styles.input}
          error={ifscError}
          autoCapitalize="characters"
        />

        <Typography variant="textSm" style={styles.label}>{t('Bank name')}</Typography>
        <Input
          value={bankName}
          type="select"
          options={bankOptions}
          onSelect={val => {
            setBankName(val);
            if (bankNameError) setBankNameError(undefined);
          }}
          onBlur={() => setBankNameError(validateBankName(bankName))}
          placeholder={t('Select bank')}
          style={styles.input}
          error={bankNameError}
        />

        <Typography variant="textSm" style={styles.label}>{t('Cancelled Cheque')}</Typography>
        <FileUpload
          onFileSelect={handleCancelledChequeSelect}
          maxSize={10}
          uploadProgress={cancelledChequeUploadProgress}
          selectedFile={cancelledChequeFile ? [cancelledChequeFile] : null}
          onFileDelete={handleCancelledChequeDelete}
        />

        <Typography variant="textSm" style={styles.label}>{t('PAN Card')} <Typography variant="textSm" style={styles.optionalText}>({t('Optional')})</Typography></Typography>
        <FileUpload
          onFileSelect={handlePanCardSelect}
          maxSize={10}
          uploadProgress={panCardUploadProgress}
          selectedFile={panCardFile ? [panCardFile] : null}
          onFileDelete={handlePanCardDelete}
        />
        
        <View style={styles.buttonContainer}>
          <Button
            onPress={handleSubmit}
            title={isLoading ? 'Saving...' : t('Next')}
            loading={isLoading}
            disabled={isLoading || !isFormValid}
          />
        </View>
      </KeyboardAwareScrollView>
    </View>
  )
}

export default BankDetailForm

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
  label: {
    color: theme.colors.gray[700],
    fontWeight: '500',
    marginBottom: 4,
    marginTop: 12,
  },
  input: {
    width: '100%',
  },
  optionalText: {
    color: theme.colors.gray[500],
    fontWeight: '400',
  },
  buttonContainer: {
    paddingVertical: 16,
    backgroundColor: 'white',
    marginTop: 'auto',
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
})
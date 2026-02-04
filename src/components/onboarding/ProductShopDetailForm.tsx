import React, { useState, useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import Logo1 from '../../assets/icons/Logo1'
import Typography from '../ui/Typography'
import Input from '../ui/Input'
import Button from '../ui/Button'
import FileUpload from '../ui/FileUpload'
import theme from '../../theme'
import { useTranslation } from 'react-i18next'
import { useSaveShopAddressMutation, useCheckPincodeServiceabilityQuery, useGetPincodeDetailsQuery } from '../../redux/apis/onboarding.api'
import { useNavigation } from '@react-navigation/native'
import { stateOptions, stateDistrictData, StateOption, DistrictOption } from '../../utils/locationData'
import { OnboardingStepResponse } from '../../types/onboarding'

interface ProductShopDetailFormProps {
    stepData?: OnboardingStepResponse['r']['data'];
    rejectionReason?: string;
    onStepComplete?: () => void;
}

function ProductShopDetailForm({ stepData, rejectionReason, onStepComplete }: ProductShopDetailFormProps) {
    const [shopName, setShopName] = useState('')
    const [addressLine1, setAddressLine1] = useState('')
    const [village, setVillage] = useState('')
    const [state, setState] = useState('')
    const [district, setDistrict] = useState('')
    const [districtOptions, setDistrictOptions] = useState<DistrictOption[]>([])
    const [pinCode, setPinCode] = useState('')
    const [pincodeError, setPincodeError] = useState('')
    const [shopActLicenseFile, setShopActLicenseFile] = useState<any[] | null>(null)
    const [shopActLicenseUploadProgress, setShopActLicenseUploadProgress] = useState(0)
    const [errors, setErrors] = useState({
        shopName: '',
        addressLine1: '',
        village: '',
        state: '',
        district: '',
        pinCode: '',
    })
    const { t } = useTranslation()
    const navigation = useNavigation()
    const [saveShopAddress, { isLoading }] = useSaveShopAddressMutation()

    const [currentPincode, setCurrentPincode] = useState<string | null>(null)
    const { data: serviceabilityData, isLoading: isCheckingServiceability } = useCheckPincodeServiceabilityQuery(
        currentPincode || '', 
        { skip: !currentPincode }
    )

    const { data: pincodeDetailsData, isLoading: isGettingPincodeDetails } = useGetPincodeDetailsQuery(
        currentPincode || '', 
        { skip: !currentPincode || !serviceabilityData?.r.data }
    )

    useEffect(() => {
        if (state) {
            setDistrictOptions(stateDistrictData[state] || [])
            setDistrict('')
        } else {
            setDistrictOptions([])
            setDistrict('')
        }
    }, [state])

    useEffect(() => {
        if (serviceabilityData && currentPincode) {
            if (serviceabilityData.r.data) {
                setPincodeError('')
            } else {
                setPincodeError(t('This pincode is not serviceable'))
                setState('')
                setDistrict('')
                setCurrentPincode(null)
            }
        }
    }, [serviceabilityData, currentPincode, t])

    useEffect(() => {
        if (pincodeDetailsData?.r.data) {
            const { state: stateName, district: districtName } = pincodeDetailsData.r.data
            const stateOption = stateOptions.find(option => 
                option.label.toLowerCase() === stateName.toLowerCase()
            )
            
            if (stateOption) {
                setState(stateOption.value)
                setDistrictNameFromAPI(districtName)
            }
            
            setCurrentPincode(null)
        }
    }, [pincodeDetailsData])

    const [districtNameFromAPI, setDistrictNameFromAPI] = useState<string | null>(null)
    
    useEffect(() => {
        if (districtNameFromAPI && state && districtOptions.length > 0) {
            const districtOption = districtOptions.find(option =>
                option.label.toLowerCase() === districtNameFromAPI.toLowerCase()
            )
            
            if (districtOption) {
                setDistrict(districtOption.value)
            }
            
            setDistrictNameFromAPI(null)
        }
    }, [districtNameFromAPI, state, districtOptions])

    // Prefill form data from stepData
    useEffect(() => {
        if (stepData?.address) {
            if (stepData.address.recipient_name) {
                setShopName(stepData.address.recipient_name);
            }
            if (stepData.address.address_line1) {
                setAddressLine1(stepData.address.address_line1);
            }
            if (stepData.address.village) {
                setVillage(stepData.address.village);
            }
            if (stepData.address.state) {
                const stateOption = stateOptions.find(option => 
                    option.label.toLowerCase() === stepData.address.state.toLowerCase()
                );
                if (stateOption) {
                    setState(stateOption.value);
                }
            }
            if (stepData.address.district) {
                // District will be set after state is set
                setTimeout(() => {
                    const districtOption = districtOptions.find(option =>
                        option.label.toLowerCase() === stepData.address.district.toLowerCase()
                    );
                    if (districtOption) {
                        setDistrict(districtOption.value);
                    }
                }, 100);
            }
            if (stepData.address.postal_code) {
                setPinCode(stepData.address.postal_code);
                if (stepData.address.postal_code.length === 6) {
                    setCurrentPincode(stepData.address.postal_code);
                }
            }
        }
    }, [stepData])

    // Handle pincode input
    const handlePincodeChange = (value: string) => {
        setPinCode(value)
        setPincodeError('')
        if (value.length < 6) {
            setState('')
            setDistrict('')
        }
        if (value.length === 6 && /^\d{6}$/.test(value)) {
            setCurrentPincode(value)
        }
    }

    const validateField = (field: string, value: string) => {
        if (field === 'pinCode') {
            if (!/^\d{6}$/.test(value)) {
                return t('Please enter a valid 6-digit pincode')
            }
            if (pincodeError) {
                return pincodeError
            }
        }
        if (!value || value.trim() === '') {
            return t(`This field is required `)
        }
        
        return ''
    }

    const handleBlur = (field: string, value: string) => {
        setErrors(prev => ({ ...prev, [field]: validateField(field, value) }))
    }

    const handleShopActLicenseSelect = (files: any[]) => {
        setShopActLicenseFile(files);
        setShopActLicenseUploadProgress(0);
        const interval = setInterval(() => {
            setShopActLicenseUploadProgress((prev) => {
                if (prev >= 100) {
                    clearInterval(interval);
                    return 100;
                }
                return prev + 10;
            });
        }, 500);
    };

    const handleShopActLicenseDelete = () => {
        setShopActLicenseFile(null);
        setShopActLicenseUploadProgress(0);
    };

    const handleSubmit = async () => {
        const newErrors = {
            shopName: validateField('shopName', shopName),
            addressLine1: validateField('addressLine1', addressLine1),
            village: validateField('village', village),
            state: validateField('state', state),
            district: validateField('district', district),
            pinCode: validateField('pinCode', pinCode),
        }
        setErrors(newErrors)
        if (Object.values(newErrors).some(error => error)) {
            return
        }
        try {
            const formData = new FormData();
            formData.append('shopName', shopName);
            formData.append('addressLine1', addressLine1);
            formData.append('village', village);
            formData.append('state', state);
            formData.append('district', district);
            formData.append('pinCode', pinCode);

            // Add shopAct license files if provided
            if (shopActLicenseFile && shopActLicenseFile.length > 0) {
                shopActLicenseFile.forEach((file) => {
                    const fileExtension = file.type === 'application/pdf' ? '.pdf' : 
                                         file.type?.includes('image') ? (file.type.includes('jpeg') || file.type.includes('jpg') ? '.jpg' : '.png') : '.pdf';
                    formData.append('files', {
                        uri: file.uri,
                        type: file.type || 'application/pdf',
                        name: `shop_act_license${fileExtension}`,
                    });
                });
            }

            await saveShopAddress(formData).unwrap()
            // Call onStepComplete if provided (for refill flow)
            if (onStepComplete) {
                onStepComplete();
            }
        } catch (error) {
            console.error('Failed to save shop address:', error)
        }
    }

    const isLoadingPincode = isCheckingServiceability || isGettingPincodeDetails

    return (
        <View style={{ flex: 1, paddingHorizontal:6 }}>
            <KeyboardAwareScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                enableOnAndroid={true}
                extraScrollHeight={24}
                style={{ flex: 1 }}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Logo1 height={100} width={60} />
                    <View style={styles.stepStyle}>
                        <Typography variant="textSm" style={styles.stepText}>
                            Step 02/05
                        </Typography>
                    </View>
                </View>

                <Typography variant="displayMd" style={styles.title}>
                    {t('Tell us about ')}{"\n"}
                    <Typography variant="displayMd" fontFamily="geist" style={styles.bold}>
                        {t('your shop')}
                    </Typography>
                </Typography>
                <Typography variant="textSm" style={styles.subtitle}>
                    {t('Give us your shop details so farmers nearby can reach you easily')}
                </Typography>

                {/* Show rejection reason if available */}
                {rejectionReason && (
                    <View style={styles.rejectionBanner}>
                        <Typography variant="textSm" style={styles.rejectionText}>
                            {rejectionReason}
                        </Typography>
                    </View>
                )}

                <Typography variant="textSm" style={styles.label}>{t('Shop name')}</Typography>
                <Input
                    value={shopName}
                    onChangeText={setShopName}
                    placeholder={t('Enter your shop name')}
                    style={styles.input}
                    onBlur={() => handleBlur('shopName', shopName)}
                    error={errors.shopName}
                />

                <Typography variant="textSm" style={styles.label}>{t('Shop address')}</Typography>
                <Input
                    value={addressLine1}
                    onChangeText={setAddressLine1}
                    placeholder={t('Enter your address')}
                    style={styles.input}
                    onBlur={() => handleBlur('addressLine1', addressLine1)}
                    error={errors.addressLine1}
                />

                <Typography variant="textSm" style={styles.label}>{t('Village')}</Typography>
                <Input
                    value={village}
                    onChangeText={setVillage}
                    placeholder={t('Enter your village name')}
                    style={styles.input}
                    onBlur={() => handleBlur('village', village)}
                    error={errors.village}
                />

                <Typography variant="textSm" style={styles.label}>{t('Pin code')}</Typography>
                <Input
                    value={pinCode}
                    onChangeText={handlePincodeChange}
                    placeholder={t('Enter your pincode')}
                    style={styles.input}
                    onBlur={() => handleBlur('pinCode', pinCode)}
                    error={errors.pinCode || pincodeError}
                    disabled={isLoadingPincode}
                />
                {isLoadingPincode && (
                    <Typography variant="textSm" style={styles.loadingText}>
                        {t('profile.checkingPincode')}
                    </Typography>
                )}

                <Typography variant="textSm" style={styles.label}>{t('profile.state')}</Typography>
                <Input
                    value={state}
                    type="select"
                    options={stateOptions.map(({ label, value }) => ({ label, value }))}
                    onSelect={val => { setState(val); handleBlur('state', val); }}
                    placeholder={t('profile.selectState')}
                    style={styles.input}
                    onBlur={() => handleBlur('state', state)}
                    error={errors.state}
                    disabled={true}
                />

                <Typography variant="textSm" style={styles.label}>{t('District')}</Typography>
                <Input
                    value={district}
                    type="select"
                    options={districtOptions}
                    onSelect={val => { setDistrict(val); handleBlur('district', val); }}
                    placeholder={t('Select district')}
                    style={styles.input}
                    onBlur={() => handleBlur('district', district)}
                    error={errors.district}
                    disabled={true}
                />

                <Typography variant="textSm" style={styles.label}>{t('Shop Act License')}</Typography>
                <FileUpload
                    onFileSelect={handleShopActLicenseSelect}
                    maxSize={10}
                    uploadProgress={shopActLicenseUploadProgress}
                    selectedFile={shopActLicenseFile}
                    onFileDelete={handleShopActLicenseDelete}
                    allowedTypes={['application/pdf', 'image/jpeg', 'image/jpg', 'image/png']}
                />
                
                <View style={styles.buttonContainer}>
                    <Button
                        onPress={handleSubmit}
                        title={isLoading ? 'Saving...' : t('Next')}
                        loading={isLoading}
                        disabled={isLoading}
                    />
                </View>
            </KeyboardAwareScrollView>
        </View>
    )
}

export default ProductShopDetailForm

const styles = StyleSheet.create({
    scrollContent: {
        flexGrow: 1,
        paddingBottom: 0,
        minHeight: '100%',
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
    fileUploadLabel: {
        color: theme.colors.gray[700],
        fontWeight: '500',
        marginTop: 12,
    },
    input: {
        width: '100%',
    },
    loadingText: {
        color: theme.colors.primary[600],
        marginTop: -8,
        marginBottom: 12,
        fontStyle: 'italic',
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
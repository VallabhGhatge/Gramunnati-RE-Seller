import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import Typography from '../ui/Typography';
import { ProductCategory } from '../../types/onboarding';
import Logo1 from '../../assets/icons/Logo1';
import theme from '../../theme';
import { useTranslation } from 'react-i18next';
import LanguageCheckButton from '../common/LanguageCheckButton';
import Button from '../ui/Button';
import { useSaveClinicDetailsMutation, useCheckPincodeServiceabilityQuery, useGetPincodeDetailsQuery } from '../../redux/apis/onboarding.api';
import Input from '../ui/Input';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { stateOptions, stateDistrictData, StateOption, DistrictOption } from '../../utils/locationData';

interface SellerAboutFormProps {
  rejectionReason?: string;
}

const SellerAboutForm: React.FC<SellerAboutFormProps> = ({ rejectionReason }) => {
    const [aadhaarNumber, setAadhaarNumber] = useState('')
    const [clinicName, setClinicName] = useState('')
    const [clinicAddress, setClinicAddress] = useState('')
    const [village, setVillage] = useState('')
    const [state, setState] = useState('')
    const [district, setDistrict] = useState('')
    const [districtOptions, setDistrictOptions] = useState<DistrictOption[]>([])
    const [pinCode, setPinCode] = useState('')
    const [pincodeError, setPincodeError] = useState('')
    const [districtNameFromAPI, setDistrictNameFromAPI] = useState<string | null>(null)
    const [errors, setErrors] = useState({
        aadhaarNumber: '',
        clinicName: '',
        clinicAddress: '',
        village: '',
        state: '',
        district: '',
        pinCode: '',
    })
    const { t } = useTranslation();
    const [saveClinicDetails, { isLoading }] = useSaveClinicDetailsMutation();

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

    // Validation logic
    const validateField = (field: string, value: string) => {
        if (field === 'pinCode') {
            if (!/^\d{6}$/.test(value)) {
                return t('Please enter a valid 6-digit pincode')
            }
            if (pincodeError) {
                return pincodeError
            }
        }
        if (field === 'aadhaarNumber') {
            if (!/^\d{12}$/.test(value)) {
                return t('Please enter a valid 12-digit Aadhaar number')
            }
        }
        if (!value || value.trim() === '') {
            return t('This field is required')
        }
        return ''
    }

    const handleBlur = (field: string, value: string) => {
        setErrors(prev => ({ ...prev, [field]: validateField(field, value) }))
    }

    // Form validation
    const isFormValid =
        aadhaarNumber.trim() !== '' &&
        clinicName.trim() !== '' &&
        clinicAddress.trim() !== '' &&
        village.trim() !== '' &&
        state.trim() !== '' &&
        district.trim() !== '' &&
        pinCode.trim() !== '' &&
        !validateField('aadhaarNumber', aadhaarNumber) &&
        !validateField('pinCode', pinCode)

    const handleSubmit = async () => {
        const newErrors = {
            aadhaarNumber: validateField('aadhaarNumber', aadhaarNumber),
            clinicName: validateField('clinicName', clinicName),
            clinicAddress: validateField('clinicAddress', clinicAddress),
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
            await saveClinicDetails({
                r: {
                    aadhaarNumber: aadhaarNumber.trim(),
                    clinicName: clinicName.trim(),
                    clinicAddress: clinicAddress.trim(),
                    village: village.trim(),
                    state: state.trim(),
                    district: district.trim(),
                    pinCode: pinCode.trim(),
                }
            }).unwrap();
        } catch (err) {
            console.error('Failed to save clinic details:', err);
        }
    }

    const isLoadingPincode = isCheckingServiceability || isGettingPincodeDetails

    return (
        <View style={{ flex: 1,paddingHorizontal:6 }}>
            <KeyboardAwareScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                enableOnAndroid={true}
                extraScrollHeight={24}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Logo1 height={100} width={60} />
                    {
                        <View style={styles.stepStyle}>
                            <Typography variant="textSm" style={styles.stepText}>
                                Step 02/04
                            </Typography>
                        </View>
                    }
                </View>

                <Typography variant="displayMd" style={styles.title}>
                    {t('Tell us')}{"\n"}
                    <Typography variant="displayMd" fontFamily="geist" style={styles.bold}>
                        {t('about yourself')}
                    </Typography>
                </Typography>
                <Typography variant="textSm" style={styles.subtitle}>
                    {t('This helps farmers recognize and trust you')}
                </Typography>

                <Typography variant="textSm" style={styles.label}>{t('Aadhaar number')}</Typography>
                <Input
                    value={aadhaarNumber}
                    onChangeText={setAadhaarNumber}
                    placeholder={t('Enter your aadhaar number')}
                    style={styles.input}
                    onBlur={() => handleBlur('aadhaarNumber', aadhaarNumber)}
                    error={errors.aadhaarNumber}
                    keyboardType="numeric"
                />

                <Typography variant="textSm" style={styles.label}>{t('Clinic name')}</Typography>
                <Input
                    value={clinicName}
                    onChangeText={setClinicName}
                    placeholder={t('Enter your clinic name')}
                    style={styles.input}
                    onBlur={() => handleBlur('clinicName', clinicName)}
                    error={errors.clinicName}
                />

                <Typography variant="textSm" style={styles.label}>{t('Clinic address')}</Typography>
                <Input
                    value={clinicAddress}
                    onChangeText={setClinicAddress}
                    placeholder={t('Enter your clinic address')}
                    style={styles.input}
                    onBlur={() => handleBlur('clinicAddress', clinicAddress)}
                    error={errors.clinicAddress}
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
                    keyboardType="numeric"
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
                    disabled={isLoadingPincode}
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
                    disabled={isLoadingPincode}
                />

                <View style={styles.buttonContainer}>
                    <Button
                        title={isLoading ? 'Saving...' : 'Next'}
                        onPress={handleSubmit}
                        loading={isLoading}
                        disabled={!isFormValid || isLoading}
                    />
                </View>
            </KeyboardAwareScrollView>
        </View>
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
    label: {
        color: theme.colors.gray[700],
        fontWeight: '500',
        marginBottom: 4,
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
});

export default SellerAboutForm; 
import React, { useState, useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import Logo1 from '../../assets/icons/Logo1'
import Typography from '../ui/Typography'
import Input from '../ui/Input'
import Button from '../ui/Button'
import theme from '../../theme'
import { useTranslation } from 'react-i18next'
import { useSaveShopAddressMutation } from '../../redux/apis/onboarding.api'
import { useNavigation } from '@react-navigation/native'
import { stateOptions, stateDistrictData, StateOption, DistrictOption } from '../../utils/locationData'

function ProductShopDetailForm() {
    const [shopName, setShopName] = useState('')
    const [addressLine1, setAddressLine1] = useState('')
    const [village, setVillage] = useState('')
    const [state, setState] = useState('')
    const [district, setDistrict] = useState('')
    const [districtOptions, setDistrictOptions] = useState<DistrictOption[]>([])
    const [pinCode, setPinCode] = useState('')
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

    useEffect(() => {
        if (state) {
            setDistrictOptions(stateDistrictData[state] || [])
            setDistrict('')
        } else {
            setDistrictOptions([])
            setDistrict('')
        }
    }, [state])

    const validateField = (field: string, value: string) => {
        if (field === 'pinCode') {
            // Check if pincode is 6 digits and numeric
            if (!/^\d{6}$/.test(value)) {
                return t('Please enter a valid 6-digit pincode')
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
            await saveShopAddress({
                r: {
                    shopName,
                    addressLine1,
                    village,
                    state,
                    district,
                    pinCode,
                }
            }).unwrap()
        } catch (error) {
            console.error('Failed to save shop address:', error)
            // Handle error appropriately
        }
    }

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
                            Step 04/06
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
                />

                <Typography variant="textSm" style={styles.label}>{t('Pin code')}</Typography>
                <Input
                    value={pinCode}
                    onChangeText={setPinCode}
                    placeholder={t('Enter your pincode')}
                    style={styles.input}
                    onBlur={() => handleBlur('pinCode', pinCode)}
                    error={errors.pinCode}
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
});
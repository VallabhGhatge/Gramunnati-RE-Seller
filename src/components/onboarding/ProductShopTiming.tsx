import React, { useState } from 'react'
import { ScrollView, StyleSheet, View, TouchableOpacity, Modal, Platform } from 'react-native'
import Logo1 from '../../assets/icons/Logo1'
import Typography from '../ui/Typography'
import theme from '../../theme'
import { useTranslation } from 'react-i18next'
import CheckIcon from '../common/CheckIcon'
import DatePicker from 'react-native-date-picker'
import Button from '../ui/Button'
import { useSaveOperatingHoursMutation } from '../../redux/apis/onboarding.api'
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'

interface ProductShopTimingProps {
    sellerType: string;
}

function ProductShopTiming({ sellerType }: ProductShopTimingProps) {
    const { t } = useTranslation();
    const [saveOperatingHours, { isLoading }] = useSaveOperatingHoursMutation();
    const daysOfWeek = [
        'SUNDAY',
        'MONDAY',
        'TUESDAY',
        'WEDNESDAY',
        'THURSDAY',
        'FRIDAY',
        'SATURDAY',
    ];
    const displayDays = [
        t('Sunday'),
        t('Monday'),
        t('Tuesday'),
        t('Wednesday'),
        t('Thursday'),
        t('Friday'),
        t('Saturday'),
    ];
    const [checkedDays, setCheckedDays] = useState<boolean[]>([false, false, false, false, false, false, false]);
    const [openingTime, setOpeningTime] = useState(new Date());
    const [closingTime, setClosingTime] = useState(new Date());
    const [showOpening, setShowOpening] = useState(false);
    const [showClosing, setShowClosing] = useState(false);

    const toggleDay = (index: number) => {
        setCheckedDays(prev => {
            const updated = [...prev];
            updated[index] = !updated[index];
            return updated;
        });
    };

    const formatTime = (date: Date) => {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const formatTimeForAPI = (date: Date) => {
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return `${hours}:${minutes}`;
    };

    const isFormValid = checkedDays.some(day => day);

    const handleSubmit = async () => {
        try {
            const selectedDays = daysOfWeek.filter((_, index) => checkedDays[index]);
            await saveOperatingHours({
                data: {
                    r: {
                        days: selectedDays,
                        opensAt: formatTimeForAPI(openingTime),
                        closesAt: formatTimeForAPI(closingTime),
                    }
                },
                sellerType
            }).unwrap();
        } catch (error) {
            console.error('Error saving operating hours:', error);
        }
    };

    return (
        <View style={{ flex: 1, paddingHorizontal:6 }}>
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
                            {sellerType === 'PRODUCT' ? 'Step 06/06' : 'Step 04/04'}
                        </Typography>
                    </View>
                </View>
                <Typography variant="displayMd" style={styles.title}>
                    {t('Set your')}{"\n"}
                    <Typography variant="displayMd" fontFamily="geist" style={styles.bold}>
                        {sellerType === 'PRODUCT' ? t('shop timings') : t('working hours')}
                    </Typography>
                </Typography>
                <Typography variant="textSm" style={styles.subtitle}>
                    {sellerType === 'PRODUCT' ? t('Tell us when your shop is open  so farmers know the best time to reach you or place orders.') : t('Farmers will book appointments during these hours')}
                </Typography>

                <Typography variant="textSm" style={styles.label}>{sellerType === 'PRODUCT' ? t('Which days is your shop open?') : t('Which days is your clinic open?')}</Typography>
                <View style={styles.checkContainer}>
                    {displayDays.map((day, idx) => (
                        <View key={day} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                            <View
                                style={[
                                    styles.checkbox,
                                    checkedDays[idx] && styles.checkboxChecked
                                ]}
                            >
                                {checkedDays[idx] && (
                                    <CheckIcon color={theme.colors.primary[600]} size={12} />
                                )}
                            </View>
                            <Typography
                                variant="textSm"
                                style={ styles.dayText }
                                onPress={() => toggleDay(idx)}
                            >
                                {day}
                            </Typography>
                            <View style={{ position: 'absolute', width: 32, height: 32, left: 0 }}
                                onTouchEnd={() => toggleDay(idx)}
                            />

                        </View>
                    ))}
                </View>

                {/* Opening and Closing Time Pickers in a single row */}
                <View style={styles.timeRow}>
                    <View style={{ flex: 1, marginRight: 8 }}>
                        <Typography variant="textSm" style={styles.label}>{t('Opening time')}</Typography>
                        <TouchableOpacity
                            style={styles.timeInput}
                            onPress={() => setShowOpening(true)}
                            activeOpacity={0.7}
                        >
                            <Typography variant="textMd" style={styles.timeText}>
                                {formatTime(openingTime)}
                            </Typography>
                            <Typography variant="textMd" style={styles.ampmText}>
                                {openingTime.getHours() >= 12 ? 'PM' : 'AM'}
                            </Typography>
                        </TouchableOpacity>
                        <Modal
                            visible={showOpening}
                            transparent
                            animationType="slide"
                            onRequestClose={() => setShowOpening(false)}
                        >
                            <View style={styles.modalOverlay}>
                                <View style={styles.pickerContainer}>
                                    <DatePicker
                                        mode="time"
                                        date={openingTime}
                                        onDateChange={setOpeningTime}
                                        locale={Platform.OS === 'ios' ? undefined : 'en'}
                                    />
                                    <TouchableOpacity onPress={() => setShowOpening(false)} style={styles.doneButton}>
                                        <Typography variant="textMd" style={{ color: theme.colors.primary[600] }}>{t('Done')}</Typography>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </Modal>
                    </View>
                    <View style={{ flex: 1, marginLeft: 8 }}>
                        <Typography variant="textSm" style={styles.label}>{t('Closing time')}</Typography>
                        <TouchableOpacity
                            style={styles.timeInput}
                            onPress={() => setShowClosing(true)}
                            activeOpacity={0.7}
                        >
                            <Typography variant="textMd" style={styles.timeText}>
                                {formatTime(closingTime)}
                            </Typography>
                            <Typography variant="textMd" style={styles.ampmText}>
                                {closingTime.getHours() >= 12 ? 'PM' : 'AM'}
                            </Typography>
                        </TouchableOpacity>
                        <Modal
                            visible={showClosing}
                            transparent
                            animationType="slide"
                            onRequestClose={() => setShowClosing(false)}
                        >
                            <View style={styles.modalOverlay}>
                                <View style={styles.pickerContainer}>
                                    <DatePicker
                                        mode="time"
                                        date={closingTime}
                                        onDateChange={setClosingTime}
                                        locale={Platform.OS === 'ios' ? undefined : 'en'}
                                    />
                                    <TouchableOpacity onPress={() => setShowClosing(false)} style={styles.doneButton}>
                                        <Typography variant="textMd" style={{ color: theme.colors.primary[600] }}>{t('Done')}</Typography>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </Modal>
                    </View>
                </View>
                
                <View style={styles.buttonContainer}>
                    <Button
                        onPress={handleSubmit}
                        title={isLoading ? 'Saving...' : t('Save and Finish')}
                        loading={isLoading}
                        disabled={isLoading || !isFormValid}
                    />
                </View>
            </KeyboardAwareScrollView>
        </View>
    )
}

export default ProductShopTiming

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
    label: {
        color: theme.colors.gray[700],
        fontWeight: '500',
        marginBottom: 4,
        marginTop: 12,
      },
    bold: {
        fontWeight: 'bold',
    },
    checkbox: {
        marginTop: 4,
        width: 16,
        height: 16,
        borderRadius: 3,
        borderWidth: 1,
        borderColor: theme.colors.gray[300],
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
        backgroundColor: theme.colors.gray[50],
      },
      checkboxChecked: {
        borderColor: theme.colors.primary[600],
        backgroundColor: theme.colors.primary[50],
      },
      checkContainer:{
        paddingTop:2
      },
      timeInput: {
        width: '100%',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderColor: theme.colors.gray[300],
        borderRadius: 8,
        backgroundColor: theme.colors.gray[50],
        marginBottom: 12,
        marginTop: 4,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    timeText: {
        color: theme.colors.gray[900],
        flex: 1,
        fontWeight: '400'
    },
    ampmText: {
        color: theme.colors.gray[700],
        fontSize: 16,
        fontWeight: '500',
        marginLeft: 12,
        textAlign: 'right',
        minWidth: 32,
    },
    timeRow: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        marginBottom: 8,
    },
    timeDisplayRow: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
        justifyContent: 'space-between',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    pickerContainer: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        width: '80%',
    },
    doneButton: {
        marginTop: 16,
        paddingVertical: 8,
        paddingHorizontal: 24,
        backgroundColor: theme.colors.primary[50],
        borderRadius: 8,
    },
    buttonContainer: {
        paddingVertical: 16,
        backgroundColor: 'white',
        marginTop: 'auto',
    },
    dayText:{
        color: theme.colors.gray[700], fontWeight: '400', paddingTop: 5
    }
})
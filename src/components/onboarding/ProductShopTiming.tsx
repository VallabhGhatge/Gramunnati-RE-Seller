import React, { useState, useEffect } from 'react'
import { ScrollView, StyleSheet, View, TouchableOpacity, Modal, Platform } from 'react-native'
import { useColorScheme } from 'nativewind'
import Logo1 from '../../assets/icons/Logo1'
import Typography from '../ui/Typography'
import theme from '../../theme'
import { useTranslation } from 'react-i18next'
import CheckIcon from '../common/CheckIcon'
import DatePicker from 'react-native-date-picker'
import Button from '../ui/Button'
import { useSaveOperatingHoursMutation } from '../../redux/apis/onboarding.api'
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import { OnboardingStepResponse } from '../../types/onboarding'

interface ProductShopTimingProps {
    sellerType: string;
    stepData?: OnboardingStepResponse['r']['data'];
    rejectionReason?: string;
    onStepComplete?: () => void;
}

interface DayTiming {
    isEnabled: boolean;
    openingTime: Date;
    closingTime: Date;
}

function ProductShopTiming({ sellerType, stepData, rejectionReason, onStepComplete }: ProductShopTimingProps) {
    const { t } = useTranslation();
    const { colorScheme } = useColorScheme();
    const isDarkMode = colorScheme === 'dark';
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
    
    // Initialize state for each day with default times
    const [dayTimings, setDayTimings] = useState<DayTiming[]>(
        daysOfWeek.map(() => ({
            isEnabled: false,
            openingTime: new Date(2024, 0, 1, 9, 0),
            closingTime: new Date(2024, 0, 1, 18, 0),
        }))
    );
    
    const [showOpening, setShowOpening] = useState<number | null>(null);
    const [showClosing, setShowClosing] = useState<number | null>(null);

    const toggleDay = (index: number) => {
        setDayTimings(prev => {
            const updated = [...prev];
            updated[index] = {
                ...updated[index],
                isEnabled: !updated[index].isEnabled
            };
            return updated;
        });
    };

    const selectAllDays = () => {
        setDayTimings(prev => prev.map(day => ({ ...day, isEnabled: true })));
    };

    const clearAllDays = () => {
        setDayTimings(prev => prev.map(day => ({ ...day, isEnabled: false })));
    };

    const hasSelectedDays = dayTimings.some(day => day.isEnabled);

    const formatTime = (date: Date) => {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const formatTimeForAPI = (date: Date) => {
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return `${hours}:${minutes}`;
    };

    const updateDayTiming = (dayIndex: number, field: 'openingTime' | 'closingTime', value: Date) => {
        setDayTimings(prev => {
            const updated = [...prev];
            updated[dayIndex] = {
                ...updated[dayIndex],
                [field]: value
            };
            return updated;
        });
    };

    // Prefill form data from stepData
    useEffect(() => {
        if (stepData?.operatingHours && stepData.operatingHours.length > 0) {
            const newDayTimings = daysOfWeek.map((dayName, index) => {
                const operatingHour = stepData.operatingHours.find(oh => oh.day === dayName);
                if (operatingHour) {
                    const [opensHour, opensMin] = operatingHour.opensAt.split(':').map(Number);
                    const [closesHour, closesMin] = operatingHour.closesAt.split(':').map(Number);
                    return {
                        isEnabled: true,
                        openingTime: new Date(2024, 0, 1, opensHour, opensMin),
                        closingTime: new Date(2024, 0, 1, closesHour, closesMin),
                    };
                }
                return {
                    isEnabled: false,
                    openingTime: new Date(2024, 0, 1, 9, 0),
                    closingTime: new Date(2024, 0, 1, 18, 0),
                };
            });
            setDayTimings(newDayTimings);
        }
    }, [stepData]);

    const isFormValid = dayTimings.some(day => day.isEnabled);

    const handleSubmit = async () => {
        try {
            const operatingHours = dayTimings
                .map((day, index) => ({
                    day: daysOfWeek[index],
                    isEnabled: day.isEnabled,
                    opensAt: formatTimeForAPI(day.openingTime),
                    closesAt: formatTimeForAPI(day.closingTime),
                }))
                .filter(day => day.isEnabled)
                .map(({ day, opensAt, closesAt }) => ({
                    day,
                    opensAt,
                    closesAt,
                }));

            await saveOperatingHours({
                data: {
                    r: {
                        operatingHours
                    }
                },
                sellerType
            }).unwrap();
            // Call onStepComplete if provided (for refill flow)
            if (onStepComplete) {
                onStepComplete();
            }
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
                            {sellerType === 'PRODUCT' ? 'Step 05/05' : 'Step 04/04'}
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

                {/* Show rejection reason if available */}
                {rejectionReason && (
                    <View style={styles.rejectionBanner}>
                        <Typography variant="textSm" style={styles.rejectionText}>
                            {rejectionReason}
                        </Typography>
                    </View>
                )}
                
                <View style={styles.labelRow}>
                    <Typography variant="textSm" style={styles.label}>{sellerType === 'PRODUCT' ? t('Which days is your shop open?') : t('Which days is your clinic open?')}</Typography>
                    <TouchableOpacity
                        onPress={hasSelectedDays ? clearAllDays : selectAllDays}
                        style={styles.selectAllButton}
                        activeOpacity={0.7}
                    >
                        <Typography variant="textSm" style={styles.selectAllText}>
                            {hasSelectedDays ? t('profile.clearAll') : t('profile.selectAll')}
                        </Typography>
                    </TouchableOpacity>
                </View>
                
                {displayDays.map((day, idx) => (
                    <View key={day} style={styles.dayContainer}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                            <View
                                style={[
                                    styles.checkbox,
                                    dayTimings[idx].isEnabled && styles.checkboxChecked
                                ]}
                            >
                                {dayTimings[idx].isEnabled && (
                                    <CheckIcon color={theme.colors.primary[600]} size={12} />
                                )}
                            </View>
                            <Typography
                                variant="textSm"
                                style={styles.dayText}
                                onPress={() => toggleDay(idx)}
                            >
                                {day}
                            </Typography>
                            <View style={{ position: 'absolute', width: 32, height: 32, left: 0 }}
                                onTouchEnd={() => toggleDay(idx)}
                            />
                        </View>
                        
                        {dayTimings[idx].isEnabled && (
                            <View style={styles.timeRow}>
                                <View style={{ flex: 1, marginRight: 8 }}>
                                    <Typography variant="textSm" style={styles.timeLabel}>{t('Opening time')}</Typography>
                                    <TouchableOpacity
                                        style={styles.timeInput}
                                        onPress={() => setShowOpening(idx)}
                                        activeOpacity={0.7}
                                    >
                                        <Typography variant="textMd" style={styles.timeText}>
                                            {formatTime(dayTimings[idx].openingTime)}
                                        </Typography>
                                        <Typography variant="textMd" style={styles.ampmText}>
                                            {dayTimings[idx].openingTime.getHours() >= 12 ? 'PM' : 'AM'}
                                        </Typography>
                                    </TouchableOpacity>
                                    <Modal
                                        visible={showOpening === idx}
                                        transparent
                                        animationType="slide"
                                        onRequestClose={() => setShowOpening(null)}
                                    >
                                        <View style={styles.modalOverlay}>
                                            <View style={[styles.pickerContainer, isDarkMode && styles.pickerContainerDark]}>
                                                <DatePicker
                                                    mode="time"
                                                    date={dayTimings[idx].openingTime}
                                                    onDateChange={(date) => updateDayTiming(idx, 'openingTime', date)}
                                                    locale={Platform.OS === 'ios' ? undefined : 'en'}
                                                    theme={isDarkMode ? 'dark' : 'light'}
                                                />
                                                <TouchableOpacity onPress={() => setShowOpening(null)} style={styles.doneButton}>
                                                    <Typography variant="textMd" style={{ color: theme.colors.primary[600] }}>{t('Done')}</Typography>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    </Modal>
                                </View>
                                <View style={{ flex: 1, marginLeft: 8 }}>
                                    <Typography variant="textSm" style={styles.timeLabel}>{t('Closing time')}</Typography>
                                    <TouchableOpacity
                                        style={styles.timeInput}
                                        onPress={() => setShowClosing(idx)}
                                        activeOpacity={0.7}
                                    >
                                        <Typography variant="textMd" style={styles.timeText}>
                                            {formatTime(dayTimings[idx].closingTime)}
                                        </Typography>
                                        <Typography variant="textMd" style={styles.ampmText}>
                                            {dayTimings[idx].closingTime.getHours() >= 12 ? 'PM' : 'AM'}
                                        </Typography>
                                    </TouchableOpacity>
                                    <Modal
                                        visible={showClosing === idx}
                                        transparent
                                        animationType="slide"
                                        onRequestClose={() => setShowClosing(null)}
                                    >
                                        <View style={styles.modalOverlay}>
                                            <View style={[styles.pickerContainer, isDarkMode && styles.pickerContainerDark]}>
                                                <DatePicker
                                                    mode="time"
                                                    date={dayTimings[idx].closingTime}
                                                    onDateChange={(date) => updateDayTiming(idx, 'closingTime', date)}
                                                    locale={Platform.OS === 'ios' ? undefined : 'en'}
                                                    theme={isDarkMode ? 'dark' : 'light'}
                                                />
                                                <TouchableOpacity onPress={() => setShowClosing(null)} style={styles.doneButton}>
                                                    <Typography variant="textMd" style={{ color: theme.colors.primary[600] }}>{t('Done')}</Typography>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    </Modal>
                                </View>
                            </View>
                        )}
                    </View>
                ))}
                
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
    labelRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
        marginTop: 12,
    },
    label: {
        color: theme.colors.gray[700],
        fontWeight: '500',
        flex: 1,
    },
    selectAllButton: {
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 8,
        backgroundColor: theme.colors.primary[50],
        borderWidth: 1,
        borderColor: theme.colors.primary[200],
    },
    selectAllText: {
        color: theme.colors.primary[600],
        fontWeight: '600',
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
    dayContainer: {
        marginBottom: 8,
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
    timeLabel: {
        color: theme.colors.gray[700],
        fontWeight: '500',
        marginBottom: 4,
    },
    timeRow: {
        flexDirection: 'row',
        alignItems: 'flex-end',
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
    pickerContainerDark: {
        backgroundColor: '#1f2937',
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
        color: theme.colors.gray[700], 
        fontWeight: '400', 
        paddingTop: 5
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
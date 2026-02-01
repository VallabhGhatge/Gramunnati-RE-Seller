import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Modal, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useColorScheme } from 'nativewind';
import { useGetMe } from '../hooks/useGetMe';
import { useSaveOperatingHoursMutation } from '../redux/apis/onboarding.api';
import Typography from '../components/ui/Typography';
import Button from '../components/ui/Button';
import BackIcon from '../assets/icons/BackIcon';
import CheckIcon from '../components/common/CheckIcon';
import DatePicker from 'react-native-date-picker';
import theme from '../theme';

interface DayTiming {
  isEnabled: boolean;
  openingTime: Date;
  closingTime: Date;
}

const ShopTimingsScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { colorScheme } = useColorScheme();
  const isDarkMode = colorScheme === 'dark';
  const { userData, refetch } = useGetMe();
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
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];

  // Initialize state with existing data or defaults
  const [dayTimings, setDayTimings] = useState<DayTiming[]>(() => {
    return daysOfWeek.map((day, index) => {
      const existingTiming = userData?.shopTimings?.find(
        (timing) => timing.day === day
      );
      
      if (existingTiming) {
        const [openingHour, openingMinute] = existingTiming.opensAt.split(':').map(Number);
        const [closingHour, closingMinute] = existingTiming.closesAt.split(':').map(Number);
        
        return {
          isEnabled: true,
          openingTime: new Date(2024, 0, 1, openingHour, openingMinute),
          closingTime: new Date(2024, 0, 1, closingHour, closingMinute),
        };
      }
      
      return {
        isEnabled: false,
        openingTime: new Date(2024, 0, 1, 9, 0),
        closingTime: new Date(2024, 0, 1, 18, 0),
      };
    });
  });
  
  const [showOpening, setShowOpening] = useState<number | null>(null);
  const [showClosing, setShowClosing] = useState<number | null>(null);

  const handleBack = () => {
    navigation.goBack();
  };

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

  const handleSave = async () => {
    try {
      const operatingHours = dayTimings
        .map((day, index) => ({
          day: daysOfWeek[index],
          isEnabled: day.isEnabled,
          opensAt: `${day.openingTime.getHours().toString().padStart(2, '0')}:${day.openingTime.getMinutes().toString().padStart(2, '0')}`,
          closesAt: `${day.closingTime.getHours().toString().padStart(2, '0')}:${day.closingTime.getMinutes().toString().padStart(2, '0')}`,
        }))
        .filter(day => day.isEnabled)
        .map(({ day, opensAt, closesAt }) => ({
          day,
          opensAt,
          closesAt,
        }));

      if (operatingHours.length === 0) {
        Alert.alert(t('profile.error'), t('profile.pleaseSelectAtLeastOneDay'));
        return;
      }

      await saveOperatingHours({
        data: {
          r: {
            operatingHours
          }
        },
        sellerType: 'PRODUCT'
      }).unwrap();

      // Refetch user data to get updated information
      await refetch();

      Alert.alert(t('profile.success'), t('profile.shopTimingsUpdatedSuccessfully'), [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      console.error('Error updating shop timings:', error);
      Alert.alert(t('profile.error'), t('profile.failedToUpdateShopTimings'));
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <BackIcon color={theme.colors.gray[800]} size={24} />
        </TouchableOpacity>
        <Typography variant="displayXs" style={styles.headerTitle}>
          {t('profile.shopTimingsTitle')}
        </Typography>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.questionRow}>
          <Typography variant="textSm" style={styles.question}>
            {t('profile.whichDaysIsYourShopOpen')}
          </Typography>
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
                  <Typography variant="textSm" style={styles.timeLabel}>{t('profile.openingTime')}</Typography>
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
                          <Typography variant="textMd" style={{ color: theme.colors.primary[600] }}>{t('profile.done')}</Typography>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </Modal>
                </View>
                <View style={{ flex: 1, marginLeft: 8 }}>
                  <Typography variant="textSm" style={styles.timeLabel}>{t('profile.closingTime')}</Typography>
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
                          <Typography variant="textMd" style={{ color: theme.colors.primary[600] }}>{t('profile.done')}</Typography>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </Modal>
                </View>
              </View>
            )}
          </View>
        ))}

        {/* Save Button */}
        <View style={styles.buttonContainer}>
          <Button
            onPress={handleSave}
            title={isLoading ? t('profile.saving') : t('profile.saveChanges')}
            loading={isLoading}
            disabled={isLoading || !dayTimings.some(day => day.isEnabled)}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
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
    paddingTop: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[100],
    borderWidth: 1,
    borderColor: theme.colors.gray[100],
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
  questionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  question: {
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
  dayText: {
    color: theme.colors.gray[700], 
    fontWeight: '400', 
    paddingTop: 5
  },
  buttonContainer: {
    paddingTop: 20,
    paddingBottom: 20,
  }
});

export default ShopTimingsScreen;

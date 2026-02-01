import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
  Alert,
  Platform,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import DatePicker from 'react-native-date-picker';
import colors from '../../theme/colors';
import { RevenueFilter } from '../../redux/apis/seller.api';

interface PeriodFilterModalProps {
  visible: boolean;
  onClose: () => void;
  selectedFilter: RevenueFilter;
  onSelectFilter: (filter: RevenueFilter) => void;
  onCustomDateSelect?: (startDate: Date, endDate: Date) => void;
}

interface FilterOption {
  value: RevenueFilter;
  labelKey: string;
}

const PeriodFilterModal: React.FC<PeriodFilterModalProps> = ({
  visible,
  onClose,
  selectedFilter,
  onSelectFilter,
  onCustomDateSelect,
}) => {
  const { t } = useTranslation();
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [showDateRangeModal, setShowDateRangeModal] = useState(false);
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(new Date());
  
  const filterOptions: FilterOption[] = [
    { value: 'TODAY', labelKey: 'home.today' },
    { value: 'YESTERDAY', labelKey: 'home.yesterday' },
    { value: 'CURRENT_WEEK', labelKey: 'home.thisWeek' },
    { value: 'LAST_WEEK', labelKey: 'home.lastWeek' },
    { value: 'CURRENT_MONTH', labelKey: 'home.thisMonth' },
    { value: 'LAST_MONTH', labelKey: 'home.lastMonth' },
    { value: 'CURRENT_YEAR', labelKey: 'home.thisYear' },
    { value: 'LAST_YEAR', labelKey: 'home.lastYear' },
    { value: 'CUSTOM_DATE', labelKey: 'home.customDateRange' },
  ];

  const handleSelect = (filter: RevenueFilter) => {
    if (filter === 'CUSTOM_DATE') {
      // Open date range selection modal
      setShowDateRangeModal(true);
    } else {
      onSelectFilter(filter);
      onClose();
    }
  };

  const handleStartDateConfirm = (date: Date) => {
    setStartDate(date);
    setShowStartDatePicker(false);
    // Reset end date if it's before start date
    if (endDate < date) {
      setEndDate(date);
    }
  };

  const handleEndDateConfirm = (date: Date) => {
    if (date < startDate) {
      Alert.alert(t('profile.error'), t('home.endDateMustBeAfterStartDate'));
      return;
    }
    setEndDate(date);
    setShowEndDatePicker(false);
  };

  const handleApplyCustomDate = () => {
    if (onCustomDateSelect) {
      onCustomDateSelect(startDate, endDate);
    }
    setShowDateRangeModal(false);
    onClose();
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.modalContainer}>
          <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalContent}>
              <View style={styles.header}>
                <Text style={styles.title}>{t('home.selectPeriod')}</Text>
                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                  <Text style={styles.closeText}>✕</Text>
                </TouchableOpacity>
              </View>

              <ScrollView
                style={styles.optionsContainer}
                showsVerticalScrollIndicator={false}
              >
                {filterOptions.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.option,
                      selectedFilter === option.value && styles.selectedOption,
                    ]}
                    onPress={() => handleSelect(option.value)}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        selectedFilter === option.value && styles.selectedOptionText,
                      ]}
                    >
                      {t(option.labelKey)}
                    </Text>
                    {selectedFilter === option.value && (
                      <View style={styles.checkmark}>
                        <Text style={styles.checkmarkText}>✓</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>

      {/* Custom Date Range Selection Modal */}
      <Modal
        visible={showDateRangeModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowDateRangeModal(false)}
      >
        <View style={styles.dateRangeOverlay}>
          <View style={styles.dateRangeModal}>
            <View style={styles.header}>
              <Text style={styles.title}>{t('home.selectDateRange')}</Text>
              <TouchableOpacity onPress={() => setShowDateRangeModal(false)} style={styles.closeButton}>
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.dateRangeContent}>
              <View style={styles.dateInputContainer}>
                <Text style={styles.dateLabel}>{t('home.startDate')}</Text>
                <TouchableOpacity
                  style={styles.dateInput}
                  onPress={() => setShowStartDatePicker(true)}
                >
                  <Text style={styles.dateInputText}>{formatDate(startDate)}</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.dateInputContainer}>
                <Text style={styles.dateLabel}>{t('home.endDate')}</Text>
                <TouchableOpacity
                  style={styles.dateInput}
                  onPress={() => setShowEndDatePicker(true)}
                >
                  <Text style={styles.dateInputText}>{formatDate(endDate)}</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.applyButton}
                onPress={handleApplyCustomDate}
              >
                <Text style={styles.applyButtonText}>{t('home.apply')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Start Date Picker */}
      <DatePicker
        modal
        open={showStartDatePicker}
        date={startDate}
        mode="date"
        maximumDate={endDate}
        onConfirm={handleStartDateConfirm}
        onCancel={() => setShowStartDatePicker(false)}
      />

      {/* End Date Picker */}
      <DatePicker
        modal
        open={showEndDatePicker}
        date={endDate}
        mode="date"
        minimumDate={startDate}
        onConfirm={handleEndDateConfirm}
        onCancel={() => setShowEndDatePicker(false)}
      />
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: Dimensions.get('window').width * 0.85,
    maxWidth: 400,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    maxHeight: Dimensions.get('window').height * 0.6,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[200],
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.gray[900],
  },
  closeButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
    backgroundColor: colors.gray[100],
  },
  closeText: {
    fontSize: 18,
    color: colors.gray[600],
  },
  optionsContainer: {
    maxHeight: Dimensions.get('window').height * 0.5,
  },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[100],
  },
  selectedOption: {
    backgroundColor: colors.primary[50],
  },
  optionText: {
    fontSize: 16,
    color: colors.gray[700],
  },
  selectedOptionText: {
    color: colors.primary[600],
    fontWeight: '600',
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary[600],
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmarkText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  dateRangeOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateRangeModal: {
    backgroundColor: 'white',
    borderRadius: 16,
    width: Dimensions.get('window').width * 0.85,
    maxWidth: 400,
    paddingBottom: 20,
  },
  dateRangeContent: {
    padding: 20,
  },
  dateInputContainer: {
    marginBottom: 20,
  },
  dateLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.gray[700],
    marginBottom: 8,
  },
  dateInput: {
    borderWidth: 1,
    borderColor: colors.gray[300],
    borderRadius: 8,
    padding: 12,
    backgroundColor: colors.gray[50],
  },
  dateInputText: {
    fontSize: 16,
    color: colors.gray[900],
  },
  applyButton: {
    backgroundColor: colors.primary[600],
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 10,
  },
  applyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default PeriodFilterModal;


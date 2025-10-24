import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import colors from '../../theme/colors';
import { RevenueFilter } from '../../redux/apis/seller.api';

interface PeriodFilterModalProps {
  visible: boolean;
  onClose: () => void;
  selectedFilter: RevenueFilter;
  onSelectFilter: (filter: RevenueFilter) => void;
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
}) => {
  const { t } = useTranslation();
  
  const filterOptions: FilterOption[] = [
    { value: 'TODAY', labelKey: 'home.today' },
    { value: 'YESTERDAY', labelKey: 'home.yesterday' },
    { value: 'CURRENT_WEEK', labelKey: 'home.thisWeek' },
    { value: 'LAST_WEEK', labelKey: 'home.lastWeek' },
    { value: 'CURRENT_MONTH', labelKey: 'home.thisMonth' },
    { value: 'LAST_MONTH', labelKey: 'home.lastMonth' },
    { value: 'CURRENT_YEAR', labelKey: 'home.thisYear' },
    { value: 'LAST_YEAR', labelKey: 'home.lastYear' },
  ];

  const handleSelect = (filter: RevenueFilter) => {
    onSelectFilter(filter);
    onClose();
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
});

export default PeriodFilterModal;


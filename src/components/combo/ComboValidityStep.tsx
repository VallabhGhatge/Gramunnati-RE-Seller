import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import Typography from '../ui/Typography';
import Button from '../ui/Button';
import { ComboFormData } from '../../screens/CreateComboScreen';
import theme from '../../theme';
import DatePicker from 'react-native-date-picker';
import { Calendar1Icon, Clock1Icon } from 'lucide-nativewind';
import { ScrollView } from 'react-native-gesture-handler';

interface ComboValidityStepProps {
  formData: ComboFormData;
  updateFormData: (updates: Partial<ComboFormData>) => void;
  onFinish: () => void;
  onPrevious: () => void;
  isLoading?: boolean;
}

const ComboValidityStep: React.FC<ComboValidityStepProps> = ({
  formData,
  updateFormData,
  onFinish,
  onPrevious,
  isLoading = false,
}) => {
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleFinish = () => {
    if (formData.startDate && formData.startTime && formData.endDate && formData.endTime) {
      const startDateTime = new Date(formData.startDate);
      startDateTime.setHours(formData.startTime.getHours(), formData.startTime.getMinutes(), 0, 0);
      
      const endDateTime = new Date(formData.endDate);
      endDateTime.setHours(formData.endTime.getHours(), formData.endTime.getMinutes(), 59, 999);

      if (startDateTime >= endDateTime) {
        Alert.alert('Error', 'End date and time must be after start date and time');
        return;
      }
    }

    onFinish();
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Start Date and Time Row */}
        <View style={styles.dateTimeRow}>
          {/* Start Date */}
          <View style={styles.dateTimeContainer}>
            <Typography variant="textSm" style={styles.label}>
              Start date (Optional)
            </Typography>
            <TouchableOpacity
              style={styles.dateTimeButton}
              onPress={() => setShowStartDatePicker(true)}
            >
              <Typography variant="textMd" style={styles.dateTimeText}>
                {formData.startDate ? formatDate(formData.startDate) : 'Start date'}
              </Typography>
              <Calendar1Icon size={16} color={theme.colors.gray[500]} />
            </TouchableOpacity>
          </View>

          {/* Start Time */}
          <View style={styles.dateTimeContainer}>
            <Typography variant="textSm" style={styles.label}>
              Start time (Optional)
            </Typography>
            <TouchableOpacity
              style={styles.dateTimeButton}
              onPress={() => setShowStartTimePicker(true)}
            >
              <Typography variant="textMd" style={styles.dateTimeText}>
                {formData.startTime ? formatTime(formData.startTime) : 'Start time'}
              </Typography>
              <Clock1Icon size={16} color={theme.colors.gray[500]} />
            </TouchableOpacity>
          </View>
        </View>

        {/* End Date and Time Row */}
        <View style={styles.dateTimeRow}>
          {/* End Date */}
          <View style={styles.dateTimeContainer}>
            <Typography variant="textSm" style={styles.label}>
              End date (Optional)
            </Typography>
            <TouchableOpacity
              style={styles.dateTimeButton}
              onPress={() => setShowEndDatePicker(true)}
            >
              <Typography variant="textMd" style={styles.dateTimeText}>
                {formData.endDate ? formatDate(formData.endDate) : 'End date'}
              </Typography>
              <Calendar1Icon size={16} color={theme.colors.gray[500]} />
            </TouchableOpacity>
          </View>

          {/* End Time */}
          <View style={styles.dateTimeContainer}>
            <Typography variant="textSm" style={styles.label}>
              End time (Optional)
            </Typography>
            <TouchableOpacity
              style={styles.dateTimeButton}
              onPress={() => setShowEndTimePicker(true)}
            >
              <Typography variant="textMd" style={styles.dateTimeText}>
                {formData.endTime ? formatTime(formData.endTime) : 'End time'}
              </Typography>
              <Clock1Icon size={16} color={theme.colors.gray[500]} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Enable/Disable Toggle */}
        <View style={styles.toggleContainer}>
          <View style={styles.toggleRow}>
            <Typography variant="textMd" style={styles.toggleLabel}>
              Enable / Disable offer immediately
            </Typography>
            <TouchableOpacity
              style={[styles.toggle, formData.isEnabled && styles.toggleActive]}
              onPress={() => updateFormData({ isEnabled: !formData.isEnabled })}
            >
              <View style={[styles.toggleThumb, formData.isEnabled && styles.toggleThumbActive]} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Navigation Buttons - Fixed at bottom */}
      <View style={styles.buttonContainer}>
        <View style={styles.buttonRow}>
          <Button
            title="Cancel"
            onPress={() => {}}
            variant="outline"
            style={styles.button}
          />
          <Button
            title="Previous"
            onPress={onPrevious}
            variant="outline"
            style={styles.button}
          />
          <Button
            title={isLoading ? 'Creating...' : 'Finish'}
            onPress={handleFinish}
            style={styles.button}
            loading={isLoading}
            disabled={isLoading}
          />
        </View>
      </View>

      {/* Date and Time Pickers */}
      <DatePicker
        modal
        open={showStartDatePicker}
        date={formData.startDate || new Date()}
        mode="date"
        minimumDate={new Date()} // Restrict to today and onwards
        onConfirm={(date) => {
          setShowStartDatePicker(false);
          updateFormData({ startDate: date });
          // If end date is before new start date, reset end date
          if (formData.endDate && formData.endDate < date) {
            updateFormData({ endDate: null, endTime: null });
          }
        }}
        onCancel={() => setShowStartDatePicker(false)}
      />

      <DatePicker
        modal
        open={showStartTimePicker}
        date={formData.startTime || new Date()}
        mode="time"
        onConfirm={(time) => {
          setShowStartTimePicker(false);
          updateFormData({ startTime: time });
        }}
        onCancel={() => setShowStartTimePicker(false)}
      />

      <DatePicker
        modal
        open={showEndDatePicker}
        date={formData.endDate || (formData.startDate || new Date())}
        mode="date"
        minimumDate={formData.startDate || new Date()} // Restrict to start date or today, whichever is later
        onConfirm={(date) => {
          setShowEndDatePicker(false);
          updateFormData({ endDate: date });
        }}
        onCancel={() => setShowEndDatePicker(false)}
      />

      <DatePicker
        modal
        open={showEndTimePicker}
        date={formData.endTime || new Date()}
        mode="time"
        onConfirm={(time) => {
          setShowEndTimePicker(false);
          updateFormData({ endTime: time });
        }}
        onCancel={() => setShowEndTimePicker(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flex: 1,
    padding: 20,
  },
  label: {
    color: theme.colors.gray[800],
    marginBottom: 8,
    fontWeight: '500',
  },
  dateTimeRow: {
    flexDirection: 'row',
    marginBottom: 24,
    gap: 12,
  },
  dateTimeContainer: {
    flex: 1,
  },
  dateTimeButton: {
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateTimeText: {
    flex: 1,
    color: theme.colors.gray[800],
  },
  toggleContainer: {
    marginBottom: 32,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toggleLabel: {
    color: theme.colors.gray[800],
    fontWeight: '500',
  },
  toggle: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.gray[200],
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleActive: {
    backgroundColor: theme.colors.primary[600],
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleThumbActive: {
    alignSelf: 'flex-end',
  },
  buttonContainer: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[100],
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  button: {
    flex: 1,
  },
});

export default ComboValidityStep;

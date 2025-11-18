import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import Typography from '../components/ui/Typography';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import BackIcon from '../assets/icons/BackIcon';
import DatePicker from 'react-native-date-picker';
import { useGetProductsQuery, useCreateOfferMutation, Product, ProductVariant } from '../redux/apis/product.api';
import theme from '../theme';
import { Calendar1Icon, Clock1Icon } from 'lucide-nativewind';

const CreateOfferScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [createOffer, { isLoading }] = useCreateOfferMutation();

  // Product selection state
  const [selectedVariantId, setSelectedVariantId] = useState('');

  // Form state
  const [originalPrice, setOriginalPrice] = useState('');
  const [discountValue, setDiscountValue] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [maxUsageLimit, setMaxUsageLimit] = useState('');
  const [isEnabled, setIsEnabled] = useState(true);

  // Date and time state
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [endTime, setEndTime] = useState<Date | null>(null);
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);

  // Fetch products for selection
  const { data: productsData } = useGetProductsQuery({
    limit: 10,
    page: 1,
    productStatus: ['active'],
  });

  // Auto-calculate offer price when discount changes
  useEffect(() => {
    if (originalPrice && discountValue) {
      const original = parseFloat(originalPrice);
      const discount = parseFloat(discountValue);
      if (!isNaN(original) && !isNaN(discount) && discount >= 0 && discount <= 100) {
        const calculatedPrice = original - (original * discount / 100);
        setOfferPrice(Math.round(calculatedPrice).toString());
      }
    }
  }, [originalPrice, discountValue]);

  // Get selected variant and set original price
  const selectedVariant = React.useMemo(() => {
    if (!selectedVariantId || !productsData?.r?.data?.data) return null;
    
    for (const product of productsData.r.data.data) {
      const variant = product.variants.find(v => v.id.toString() === selectedVariantId);
      if (variant) return { ...variant, productName: product.productName };
    }
    return null;
  }, [selectedVariantId, productsData]);

  // Set original price when variant is selected
  useEffect(() => {
    if (selectedVariant) {
      setOriginalPrice(selectedVariant.price.toString());
    }
  }, [selectedVariant]);

  // Get today's date at start of day for minimum date validation
  const getTodayStart = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  };

  // Get minimum date for end date picker (start date or today, whichever is later)
  const getEndDateMinimum = () => {
    const today = getTodayStart();
    if (startDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      return start > today ? start : today;
    }
    return today;
  };

  // Validate and handle start date selection
  const handleStartDateConfirm = (date: Date) => {
    setShowStartDatePicker(false);
    const today = getTodayStart();
    const selectedDate = new Date(date);
    selectedDate.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      Alert.alert(t('profile.error'), 'Start date must be today or a future date');
      return;
    }

    setStartDate(date);

    // If end date is set and is before the new start date, reset end date
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(0, 0, 0, 0);
      if (end < selectedDate) {
        setEndDate(null);
        setEndTime(null);
        Alert.alert(t('profile.error'), 'End date has been reset as it was before the new start date');
      }
    }
  };

  // Validate and handle end date selection
  const handleEndDateConfirm = (date: Date) => {
    setShowEndDatePicker(false);
    const minDate = getEndDateMinimum();
    const selectedDate = new Date(date);
    selectedDate.setHours(0, 0, 0, 0);

    if (selectedDate < minDate) {
      Alert.alert(
        t('profile.error'),
        startDate
          ? 'End date must be greater than or equal to start date'
          : 'End date must be today or a future date'
      );
      return;
    }

    setEndDate(date);
  };

  // Validate start time if start date is today
  const handleStartTimeConfirm = (time: Date) => {
    setShowStartTimePicker(false);
    if (startDate) {
      const today = new Date();
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      today.setHours(0, 0, 0, 0);

      // If start date is today, time must be in the future
      if (start.getTime() === today.getTime()) {
        const now = new Date();
        const selectedTime = new Date(time);
        selectedTime.setFullYear(now.getFullYear(), now.getMonth(), now.getDate());

        if (selectedTime <= now) {
          Alert.alert(t('profile.error'), 'Start time must be in the future when start date is today');
          return;
        }
      }
    }

    setStartTime(time);
  };

  // Validate end time based on start date/time
  const handleEndTimeConfirm = (time: Date) => {
    setShowEndTimePicker(false);
    if (startDate && startTime && endDate) {
      const startDateTime = formatDateTimeForAPI(startDate, startTime);
      const endDateTime = formatDateTimeForAPI(endDate, time);

      if (new Date(startDateTime) >= new Date(endDateTime)) {
        Alert.alert(t('profile.error'), 'End date and time must be after start date and time');
        return;
      }
    }

    setEndTime(time);
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const handleVariantSelect = (variantId: string) => {
    setSelectedVariantId(variantId);
  };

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

  const formatDateTimeForAPI = (date: Date, time: Date) => {
    const combined = new Date(date);
    combined.setHours(time.getHours(), time.getMinutes(), 0, 0);
    return combined.toISOString();
  };

  const handleSubmit = async () => {
    try {
      if (!selectedVariant || !originalPrice || !discountValue || !offerPrice || !startDate || !startTime || !endDate || !endTime) {
        Alert.alert(t('profile.error'), t('profile.pleaseFillInAllRequiredFields'));
        return;
      }

      if (parseFloat(discountValue) < 0 || parseFloat(discountValue) > 100) {
        Alert.alert(t('profile.error'), t('profile.discountMustBeBetweenZeroAndHundred'));
        return;
      }

      // Validate start date is not in the past
      const today = getTodayStart();
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      if (start < today) {
        Alert.alert(t('profile.error'), 'Start date must be today or a future date');
        return;
      }

      // If start date is today, validate start time is in the future
      if (start.getTime() === today.getTime()) {
        const now = new Date();
        const startDateTime = new Date(startDate);
        startDateTime.setHours(startTime.getHours(), startTime.getMinutes(), 0, 0);
        if (startDateTime <= now) {
          Alert.alert(t('profile.error'), 'Start date and time must be in the future');
          return;
        }
      }

      // Validate end date is >= start date
      const end = new Date(endDate);
      end.setHours(0, 0, 0, 0);
      if (end < start) {
        Alert.alert(t('profile.error'), 'End date must be greater than or equal to start date');
        return;
      }

      const startDateTime = formatDateTimeForAPI(startDate, startTime);
      const endDateTime = formatDateTimeForAPI(endDate, endTime);

      if (new Date(startDateTime) >= new Date(endDateTime)) {
        Alert.alert(t('profile.error'), t('profile.endDateMustBeAfterStartDate'));
        return;
      }

      await createOffer({
        productId: selectedVariant.productId,
        variantId: selectedVariant.id,
        originalPrice: parseFloat(originalPrice),
        discountValue: parseFloat(discountValue),
        offerPrice: parseFloat(offerPrice),
        dateRanges: [{
          startAt: startDateTime,
          endAt: endDateTime,
        }],
        maxUsageLimit: parseInt(maxUsageLimit) || 0,
        isEnabled,
        isActive: isEnabled,
      }).unwrap();

      Alert.alert(
        t('profile.success'),
        t('profile.offerCreatedSuccessfully'),
        [
          {
            text: 'Done',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error: any) {
      console.error('Error creating offer:', error);
      Alert.alert(t('profile.error'), t('profile.failedToCreateOffer'));
    }
  };


  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <BackIcon color={theme.colors.gray[800]} size={24} />
        </TouchableOpacity>
        <Typography variant='displayXs' style={styles.headerTitle}>
          {t('profile.createNewOfferTitle')}
        </Typography>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Product Selection */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            {t('profile.product')}
          </Typography>
          <Input
            type="select"
            value={selectedVariantId}
            onSelect={handleVariantSelect}
            placeholder={t('profile.selectProduct')}
            options={React.useMemo(() => {
              if (!productsData?.r?.data?.data) return [];
              
              const options: { key: string; label: string; value: string }[] = [];
              
              productsData.r.data.data.forEach(product => {
                product.variants.forEach(variant => {
                  options.push({
                    key: `${product.id}-${variant.id}`,
                    label: `${product.productName} - ${variant.variantName} (₹${variant.price})`,
                    value: variant.id.toString()
                  });
                });
              });
              
              return options;
            }, [productsData])}
          />
        </View>

        {/* Original Price */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            {t('profile.originalPrice')}
          </Typography>
          <View style={[styles.input, styles.disabledInput]}>
            <Typography variant="textMd" style={styles.disabledInputText}>
              {originalPrice || t('profile.originalPriceOfProduct')}
            </Typography>
          </View>
        </View>

        {/* Discount */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            {t('profile.discount')}
          </Typography>
          <Input
            value={discountValue}
            onChangeText={setDiscountValue}
            placeholder={t('profile.enterDiscountInPercent')}
            keyboardType="numeric"
            style={styles.input}
          />
        </View>

        {/* Offer Price */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            {t('profile.offerPrice')}
          </Typography>
          <Input
            value={offerPrice}
            onChangeText={setOfferPrice}
            placeholder={t('profile.offerPriceOfProduct')}
            keyboardType="numeric"
            style={styles.input}
          />
        </View>

        {/* Date and Time Row */}
        <View style={styles.dateTimeRow}>
          {/* Start Date */}
          <View style={styles.dateTimeContainer}>
            <Typography variant="textSm" style={styles.label}>
              {t('profile.startDate')}
            </Typography>
            <TouchableOpacity
              style={styles.dateTimeButton}
              onPress={() => setShowStartDatePicker(true)}
            >
              <Typography variant="textMd" style={styles.dateTimeText}>
                {startDate ? formatDate(startDate) : t('profile.startDate')}
              </Typography>
              <Calendar1Icon size={16} color={theme.colors.gray[500]} />
            </TouchableOpacity>
          </View>

          {/* Start Time */}
          <View style={styles.dateTimeContainer}>
            <Typography variant="textSm" style={styles.label}>
              {t('profile.startTime')}
            </Typography>
            <TouchableOpacity
              style={styles.dateTimeButton}
              onPress={() => setShowStartTimePicker(true)}
            >
              <Typography variant="textMd" style={styles.dateTimeText}>
                {startTime ? formatTime(startTime) : t('profile.startTime')}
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
              {t('profile.endDate')}
            </Typography>
            <TouchableOpacity
              style={styles.dateTimeButton}
              onPress={() => setShowEndDatePicker(true)}
            >
              <Typography variant="textMd" style={styles.dateTimeText}>
                {endDate ? formatDate(endDate) : t('profile.endDate')}
              </Typography>
              <Calendar1Icon size={16} color={theme.colors.gray[500]} />
            </TouchableOpacity>
          </View>

          {/* End Time */}
          <View style={styles.dateTimeContainer}>
            <Typography variant="textSm" style={styles.label}>
              {t('profile.endTime')}
            </Typography>
            <TouchableOpacity
              style={styles.dateTimeButton}
              onPress={() => setShowEndTimePicker(true)}
            >
              <Typography variant="textMd" style={styles.dateTimeText}>
                {endTime ? formatTime(endTime) : t('profile.endTime')}
              </Typography>
              <Clock1Icon size={16} color={theme.colors.gray[500]} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Max Usage Limit */}
        <View style={styles.inputContainer}>
          <Typography variant="textSm" style={styles.label}>
            {t('profile.maxUsageLimit')}
          </Typography>
          <Input
            value={maxUsageLimit}
            onChangeText={setMaxUsageLimit}
            placeholder={t('profile.forExRedemptions')}
            keyboardType="numeric"
            style={styles.input}
          />
        </View>

        {/* Enable/Disable Toggle */}
        <View style={styles.toggleContainer}>
          <View style={styles.toggleRow}>
            <Typography variant="textMd" style={styles.toggleLabel}>
              {t('profile.enableDisableOfferImmediately')}
            </Typography>
            <TouchableOpacity
              style={[styles.toggle, isEnabled && styles.toggleActive]}
              onPress={() => setIsEnabled(!isEnabled)}
            >
              <View style={[styles.toggleThumb, isEnabled && styles.toggleThumbActive]} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Create Button */}
        <View style={styles.buttonContainer}>
          <Button
            onPress={handleSubmit}
            title={isLoading ? t('profile.creating') : t('profile.createNewOfferButton')}
            loading={isLoading}
            disabled={isLoading || !selectedVariant || !originalPrice || !discountValue || !offerPrice || !startDate || !startTime || !endDate || !endTime}
          />
        </View>
      </ScrollView>


      {/* Date and Time Pickers */}
      <DatePicker
        modal
        open={showStartDatePicker}
        date={startDate || new Date()}
        mode="date"
        minimumDate={getTodayStart()}
        onConfirm={handleStartDateConfirm}
        onCancel={() => setShowStartDatePicker(false)}
      />

      <DatePicker
        modal
        open={showStartTimePicker}
        date={startTime || new Date()}
        mode="time"
        onConfirm={handleStartTimeConfirm}
        onCancel={() => setShowStartTimePicker(false)}
      />

      <DatePicker
        modal
        open={showEndDatePicker}
        date={endDate || getEndDateMinimum()}
        mode="date"
        minimumDate={getEndDateMinimum()}
        onConfirm={handleEndDateConfirm}
        onCancel={() => setShowEndDatePicker(false)}
      />

      <DatePicker
        modal
        open={showEndTimePicker}
        date={endTime || new Date()}
        mode="time"
        onConfirm={handleEndTimeConfirm}
        onCancel={() => setShowEndTimePicker(false)}
      />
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
  },
  inputContainer: {
    marginBottom: 24,
  },
  label: {
    color: theme.colors.gray[800],
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  disabledInput: {
    backgroundColor: theme.colors.gray[50],
    borderColor: theme.colors.gray[200],
  },
  disabledInputText: {
    color: theme.colors.gray[600],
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
    paddingBottom: 20,
  },
});

export default CreateOfferScreen;

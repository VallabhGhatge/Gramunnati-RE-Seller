import React, { useState } from 'react';
import { TextInput, StyleSheet, ViewStyle, TextStyle, TouchableOpacity, View, Text, Platform, Modal, FlatList } from 'react-native';
import theme from '../../theme';
import DownArrow from '../../assets/icons/DownArrow';
import Typography from './Typography';
import { countries, Country } from '../../data/countries';

type InputProps = {
  value: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  style?: ViewStyle | TextStyle;
  secureTextEntry?: boolean;
  type?: 'text' | 'select' | 'phonenumber';
  options?: { key?: string, label: string; value: string }[];
  onSelect?: (value: string) => void;
  disabled?: boolean;
  onCountryChange?: (country: Country) => void;
  defaultCountryCode?: string;
  error?: string;
  onBlur?: () => void;
  keyboardType?: 'default' | 'numeric' | 'email-address' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  startIcon?: any;
  multiline?: boolean;
};

const Input: React.FC<InputProps> = ({
  value,
  onChangeText,
  placeholder,
  style,
  secureTextEntry,
  type = 'text',
  options = [],
  onSelect,
  disabled = false,
  onCountryChange,
  defaultCountryCode = 'IN',
  error,
  onBlur,
  keyboardType,
  autoCapitalize,
  startIcon,
  multiline
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<Country>(() => {
    return countries.find(c => c.code === defaultCountryCode) || countries[0];
  });
  const [isCountryModalOpen, setCountryModalOpen] = useState(false);

  if (type === 'select') {
    const selectedLabel = options.find(opt => opt.value === value)?.label || placeholder || '';
    return (
      <View style={[styles.selectContainer, style]}>
        <TouchableOpacity
          style={[
            styles.input,
            { justifyContent: 'space-between' },
            error && styles.inputError
          ]}
          onPress={() => !disabled && setIsOpen(true)}
          activeOpacity={0.7}
          disabled={disabled}
        >
          <View style={styles.selectContent}>
            {startIcon && (
              <View style={styles.startIconContainer}>
                {startIcon}
              </View>
            )}
            <Typography
              variant='textMd'
              style={[
                styles.selectLabel,
                {
                  color: value ? theme.colors.gray[900] : theme.colors.gray[500],
                  maxWidth: '100%' as const
                }
              ]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {selectedLabel}
            </Typography>
          </View>
          <DownArrow />
        </TouchableOpacity>

        {error && (
          <Typography variant="textSm" style={styles.errorText}>
            {error}
          </Typography>
        )}

        <Modal
          visible={isOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setIsOpen(false)}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            onPress={() => setIsOpen(false)}
            activeOpacity={1}
          >
            <View style={styles.modalContent}>
              <FlatList
                data={options}
                keyExtractor={item => item.value}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.optionItem,
                      item.value === value && styles.selectedOption
                    ]}
                    onPress={() => {
                      setIsOpen(false);
                      onSelect && onSelect(item.value);
                    }}
                  >
                    <Typography variant='textMd' style={[
                      styles.optionText,
                      item.value === value && styles.selectedOptionText
                    ]
                    }>
                      {item.label}
                    </Typography>
                  </TouchableOpacity>
                )}
              />
            </View>
          </TouchableOpacity>
        </Modal>
      </View>
    );
  }

  if (type === 'phonenumber') {
    const handleCountrySelect = (country: Country) => {
      setSelectedCountry(country);
      if (onCountryChange) {
        onCountryChange(country);
      }
      setCountryModalOpen(false);
    }

    return (
      <View>
        <View style={[
          styles.input,
          { paddingHorizontal: 0, paddingVertical: 0, alignItems: 'center', flexDirection: 'row' },
          error && styles.inputError
        ]}>
          {startIcon && (
            <View style={styles.startIconContainer}>
              {startIcon}
              start
            </View>
          )}
          <TouchableOpacity
            style={styles.countryPickerButton}
            onPress={() => !disabled && setCountryModalOpen(true)}
            disabled={disabled}
            activeOpacity={0.7}
          >
            <Typography variant="textMd" style={{ fontWeight: '500' }}>{selectedCountry.code}</Typography>
            <DownArrow style={{ marginLeft: 8 }} />
          </TouchableOpacity>

          <View style={styles.separator} />

          <Typography variant="textMd" style={{ marginLeft: 12, color: theme.colors.gray[900], fontWeight: '500' }}>
            {selectedCountry.dial_code}
          </Typography>

          <TextInput
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            style={[styles.phoneTextInput]}
            placeholderTextColor={theme.colors.gray[500]}
            keyboardType="numeric"
            editable={!disabled}
            onBlur={onBlur}
          />
        </View>

        {error && (
          <Typography variant="textSm" style={styles.errorText}>
            {error}
          </Typography>
        )}

        <Modal
          visible={isCountryModalOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setCountryModalOpen(false)}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            onPress={() => setCountryModalOpen(false)}
            activeOpacity={1}
          >
            <View style={styles.modalContent}>
              <FlatList
                data={countries}
                keyExtractor={item => item.code}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.optionItem,
                      item.code === selectedCountry.code && styles.selectedOption
                    ]}
                    onPress={() => handleCountrySelect(item)}
                  >
                    <Typography variant='textMd' style={[
                      styles.optionText,
                      item.code === selectedCountry.code && styles.selectedOptionText
                    ]
                    }>
                      {item.name} ({item.dial_code})
                    </Typography>
                  </TouchableOpacity>
                )}
              />
            </View>
          </TouchableOpacity>
        </Modal>
      </View>
    );
  }

  return (
    <View>
      {startIcon && (
        <View style={styles.iconWrapper}>
          {startIcon}
        </View>
      )}
      <TextInput
        multiline={multiline ?? false}
        numberOfLines={multiline ? 3 : 1}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        style={[
          styles.input,
          {
            backgroundColor: theme.colors.gray[50],
            color: value ? theme.colors.gray[900] : theme.colors.gray[500],
            paddingLeft: startIcon ? 42 : 12,
            height: multiline ? 100 : 'auto',
            textAlignVertical: multiline ? 'top' : 'center',
          },
          style
        ]}
        placeholderTextColor={theme.colors.gray[500]}
        secureTextEntry={secureTextEntry}
        editable={!disabled}
        onBlur={onBlur}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
      />
      {error && (
        <Typography variant="textXs" style={styles.errorText}>
          {error}
        </Typography>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  selectContainer: {
    width: '100%',
  },
  input: {
    width: '100%',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: theme.colors.gray[300],
    borderRadius: 8,
    fontFamily: theme.typography.fontFamily.plusJakarta,
    fontSize: theme.typography.variants.textMd.fontSize,
    color: theme.colors.gray[900],
    backgroundColor: theme.colors.gray[50],
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputError: {
    borderColor: theme.colors.error[300],
  },
  errorText: {
    color: theme.colors.error[500],
    marginTop: -8,
    marginBottom: 12,
    // marginLeft: 4,
    fontWeight: '500',
  },
  phoneTextInput: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 10,
    fontFamily: theme.typography.fontFamily.plusJakarta,
    fontSize: theme.typography.variants.textMd.fontSize,
    color: theme.colors.gray[900],
    fontWeight: '500'
  },
  countryPickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    height: '100%',
  },
  separator: {
    width: 1,
    height: '60%',
    backgroundColor: theme.colors.gray[300],
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: theme.colors.gray[50],
    borderRadius: 12,
    padding: 8,
    width: '80%',
    maxHeight: 600,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  optionItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  selectedOption: {
    backgroundColor: theme.colors.primary[50],
  },
  optionText: {
    fontSize: theme.typography.variants.textSm.fontSize,
    color: theme.colors.gray[900],
    fontWeight: 500
  },
  selectedOptionText: {
    color: theme.colors.primary[600],
    fontWeight: 700
  },
  selectLabel: {
    fontWeight: 400
  },
  selectContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  startIconContainer: {
    marginRight: 8,
  },
  iconWrapper: {
    position: 'absolute',
    left: 10,
    zIndex: 1,
    top: 10
  },
});

export default Input; 
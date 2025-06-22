import React from 'react';
import { TouchableOpacity, View, StyleSheet } from 'react-native';
import theme from '../../theme';
import Typography from '../ui/Typography';
import { hexToRgba } from '../../utils/hextorgba';

interface LanguageRadioButtonProps {
  label: string;
  description: string;
  checked: boolean;
  onPress: () => void;
}

const LanguageRadioButton: React.FC<LanguageRadioButtonProps> = ({ label, description, checked, onPress }) => {
  return (
    <TouchableOpacity
      style={[styles.container, checked && styles.checkedContainer]}
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected: checked }}
      activeOpacity={0.85}
    >
      <View style={[styles.radio, checked && styles.radioChecked]}>
        {checked && <View style={styles.radioDot} />}
      </View>
      <View style={styles.textContainer}>
        <Typography variant="textMd" style={styles.label}>{label}</Typography>
        <Typography variant="textSm" style={styles.description}>{description}</Typography>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    backgroundColor: theme.colors.gray[50],
  },
  checkedContainer: {
    borderColor: theme.colors.secondary[600],
    backgroundColor: hexToRgba(theme.colors.secondary[600], 0.05),
  },
  radio: {
    marginTop:4,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: theme.colors.gray[400],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    backgroundColor: theme.colors.gray[50],
  },
  radioChecked: {
    borderColor: theme.colors.primary[600],
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 6,
    backgroundColor: theme.colors.primary[600],
  },
  textContainer: {
    flex: 1,
  },
  label: {
    color: theme.colors.gray[900],
    marginBottom: 2,
  },
  description: {
    color: theme.colors.gray[700],
    fontWeight:400
  },
});

export default LanguageRadioButton; 
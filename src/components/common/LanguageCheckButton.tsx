import React from 'react';
import { TouchableOpacity, View, StyleSheet } from 'react-native';
import theme from '../../theme';
import Typography from '../ui/Typography';
import { hexToRgba } from '../../utils/hextorgba';
import CheckIcon from './CheckIcon';

interface LanguageCheckButtonProps {
  label: string;
  description: string;
  checked: boolean;
  onPress: () => void;
}

const LanguageCheckButton: React.FC<LanguageCheckButtonProps> = ({ label, description, checked, onPress }) => {
  return (
    <TouchableOpacity
      style={[styles.container, checked && styles.checkedContainer]}
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      activeOpacity={0.85}
    >
      <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
        {checked && (
          <CheckIcon color={theme.colors.primary[600]} size={12} />
        )}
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
  textContainer: {
    flex: 1,
  },
  label: {
    color: theme.colors.gray[900],
    marginBottom: 2,
  },
  description: {
    color: theme.colors.gray[700],
    fontWeight: 400,
  },
});

export default LanguageCheckButton; 
import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import theme from '../../theme';
import CheckIcon from '../../assets/icons/CheckIcon';

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  style?: any;
  labelStyle?: any;
}

const Checkbox: React.FC<CheckboxProps> = ({ checked, onChange, label, style, labelStyle }) => {
  return (
    <TouchableOpacity style={[styles.container, style]} onPress={() => onChange(!checked)} activeOpacity={0.7}>
      <View style={[styles.box]}>
        {checked && <CheckIcon />}
      </View>
      {label && <Text style={[styles.label, labelStyle]}>{label}</Text>}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  box: {
    width: 16,
    height: 16,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: theme.colors.primary[600],
    backgroundColor: theme.colors.gray[50],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  check: {
    width: 10,
    height: 10,
    borderRadius: 2,
    backgroundColor: '#fff',
  },
  label: {
    color: theme.colors.gray[700],
    fontSize: theme.typography.variants.textMd.fontSize,
    fontFamily: theme.typography.fontFamily.plusJakarta,
  },
});

export default Checkbox; 
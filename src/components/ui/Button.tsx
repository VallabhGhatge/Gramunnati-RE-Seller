import React from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle, TextStyle, View, ActivityIndicator } from 'react-native';
import theme from '../../theme';
import Typography from './Typography';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';

type ButtonProps = {
  title: string;
  onPress: () => void;
  style?: ViewStyle;
  textStyle?: TextStyle;
  disabled?: boolean;
  variant?: ButtonVariant;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  loading?: boolean;
  fontFamily?: keyof typeof theme.typography.fontFamily;
};

const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  style,
  textStyle,
  disabled,
  variant = 'primary',
  startIcon,
  endIcon,
  loading = false,
  fontFamily,
}) => {
  const getVariantStyles = () => {
    const baseStyle = {
      backgroundColor: disabled ? 'rgba(7, 51, 24, 0.2)' : theme.colors.primary[600],
      borderWidth: 0,
    };

    switch (variant) {
      case 'secondary':
        return {
          backgroundColor: disabled ? 'rgba(7, 51, 24, 0.2)' : theme.colors.primary[50],
          borderWidth: 0,
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: disabled ? 'rgba(7, 51, 24, 0.2)' : theme.colors.primary[500],
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
          borderWidth: 0,
        };
      default:
        return baseStyle;
    }
  };

  const getTextColor = () => {
    if (disabled) return 'white';
    
    switch (variant) {
      case 'secondary':
        return theme.colors.primary[700];
      case 'outline':
      case 'ghost':
        return theme.colors.primary[600];
      default:
        return '#fff';
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        getVariantStyles(),
        style,
      ]}
      onPress={onPress}
      activeOpacity={0.8}
      disabled={disabled || loading}
    >
      <View style={styles.contentContainer}>
        {loading ? (
          <ActivityIndicator color={getTextColor()} />
        ) : (
          <>
            {startIcon && <View style={styles.iconContainer}>{startIcon}</View>}
            <Typography 
              variant="textMd" 
              fontFamily={fontFamily}
              style={[styles.text, { color: getTextColor() }, textStyle]}
            >
              {title}
            </Typography>
            {endIcon && <View style={styles.iconContainer}>{endIcon}</View>}
          </>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    // paddingHorizontal: 8,
    marginRight:8
  },
  text: {
    fontSize: theme.typography.variants.textMd.fontSize,
    fontWeight: '600',
  },
});

export default Button; 
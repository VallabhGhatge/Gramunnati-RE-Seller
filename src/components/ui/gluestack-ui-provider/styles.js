import { useColorMode } from "@gluestack-style/react";

// Base backgrounds
const bgClasses = {
    bgBase: "bg-background-0 dark:bg-background-0", // Main background
    bgPrimary: "bg-background-50 dark:bg-background-50", // Slightly elevated background
    bgSecondary: "bg-background-100 dark:bg-background-100", // Cards, sections
    bgTertiary: "bg-background-200 dark:bg-background-200", // More elevated content
    
    // Special backgrounds
    bgError: "bg-background-error dark:bg-background-error",
    bgWarning: "bg-background-warning dark:bg-background-warning",
    bgSuccess: "bg-background-success dark:bg-background-success",
    bgInfo: "bg-background-info dark:bg-background-info",
    bgMuted: "bg-background-muted dark:bg-background-muted",
  }

  
  // Text colors
const textClasses = {
    textPrimary: "text-typography-900 dark:text-typography-900", // Main text
    textSecondary: "text-typography-700 dark:text-typography-700", // Less prominent text
    textTertiary: "text-typography-500 dark:text-typography-900", // Hint, placeholder text
    
    // Special text colors
    textError: "text-error-600 dark:text-error-600",
    textSuccess: "text-success-600 dark:text-success-600",
    textWarning: "text-warning-600 dark:text-warning-600",
    textDisabled: "text-gray-400 dark:text-gray-500",
    // textInfo: "text-info-700 dark:text-info-700",
    textInfo: "text-primary-600 dark:text-primary-400", 
    
    // Inverted text (for colored backgrounds)
    textOnPrimary: "text-typography-50 dark:text-typography-950",
    textSecondaryOnPrimary: "text-typography-50 dark:text-typography-950",
} 
  
const borderClasses = {
    borderDefault: "border border-outline-300 dark:border-outline-300",
    borderFocus: "border border-primary-300 dark:border-primary-300",
    borderError: "border-error-500 dark:border-error-500",
    borderSuccess: "border-success-500 dark:border-success-700",
    
    // Border widths
    borderThin: "border border-[0.5px] border-gray-300 dark:border-gray-700",
    borderNormal: "border border border-gray-300 dark:border-gray-700",
    borderThick: "border-2 border-gray-300 dark:border-gray-700",
}
  
const buttonClasses = {
  // Primary Button
  buttonPrimary: 'bg-primary-700 dark:bg-primary-700',
  buttonPrimaryHover: 'active:bg-primary-700 dark:active:bg-primary-700',
  buttonPrimaryText: 'text-white dark:text-white',

  // Secondary Button
  buttonSecondary: 'bg-secondary-200 dark:bg-secondary-200',
  buttonSecondaryHover: 'active:bg-secondary-300 dark:active:bg-secondary-300',
  buttonSecondaryText: 'text-typography-800 dark:text-typography-800',

  // Tertiary/Outline Button
  buttonOutline:
    'bg-transparent border border-medium border-primary-700 dark:border-primary-700',
  buttonOutlineHover: 'active:bg-secondary-100 dark:active:bg-secondary-600',
  buttonOutlineText: 'text-primary-700 dark:text-primary-700',

  // Error Button
  buttonError: 'bg-error-600 dark:bg-error-600',
  buttonErrorHover: 'active:bg-error-700 dark:active:bg-error-700',
  buttonErrorText: 'text-white dark:text-white',

  // Add these if needed
  buttonSuccess: 'bg-success-700 dark:bg-success-700',
  buttonSuccessHover: 'active:bg-success-700 dark:active:bg-success-700',
  buttonSuccessText: 'text-success-700 dark:text-success-700',

  // For disabled state
  buttonDisabled: 'bg-primary-700 dark:bg-primary-700 opacity-50',
  buttonDisabledText: 'text-typography-500 dark:text-typography-300',

  // Common Button Styles
  buttonBase: 'py-2 px-4 gap-2 rounded-md flex-row items-center justify-center',
  buttonSmall: 'py-1 px-3 rounded text-sm',
  buttonLarge: 'py-3 px-6 rounded-xl text-lg',
};
  
const cardClasses = {
    card: "bg-background-50 dark:bg-background-50 rounded-lg p-4 shadow",
    cardElevated: "bg-background-50 dark:bg-background-50 rounded-lg p-4 shadow-md",
    cardOutline: "bg-background-0 dark:bg-background-0 border border-outline-300 dark:border-outline-300 rounded-lg p-4",
}
  
const inputClasses = {
    input: "bg-background-0 dark:bg-background-0 border border-outline-300 dark:border-outline-300 rounded-md p-2 text-typography-900 dark:text-typography-900",
    inputFocus: "border-primary-600 dark:border-primary-600",
    inputError: "border-error-500 dark:border-error-500 bg-background-error dark:bg-background-error",
    inputSuccess: "border-success-500 dark:border-success-500",
    inputDisabled: "bg-secondary-100 dark:bg-secondary-300 opacity-50",
}
  
const dividerClasses = {
    divider: "h-[1px] bg-outline-200 dark:bg-outline-200 my-2",
    dividerVertical: "w-[1px] bg-outline-200 dark:bg-outline-200 mx-2 self-stretch",
}

export const useThemeColors = () => {
  const { colorMode } = useColorMode();
  const isDark = colorMode === 'dark';

  return {
    primaryColor: isDark ? '#6B9DFF' : '#4682F9', // Direct color value instead of token
    inactiveColor: isDark ? '#9E9E9E' : '#666666', // Direct color value instead of token
    
    // Background colors
    backgroundBase: isDark ? '#272625' : '#f1f1f1',
    backgroundSecondary: isDark ? '#414040' : '#d1d1d1',
    
    // Border colors
    borderColor: isDark ? '$dark300' : '$light300',
    
    // Input style uses Gluestack's styling approach
    inputStyled: {
      bgColor: isDark ? '$dark800' : '$light50',
      borderColor: isDark ? '$dark400' : '$light300',
      borderWidth: 1,
      borderRadius: 'xl',
      p: 3,
      px: 4,
    }
  };
};
  
export {bgClasses, textClasses, borderClasses, buttonClasses, cardClasses, inputClasses, dividerClasses}
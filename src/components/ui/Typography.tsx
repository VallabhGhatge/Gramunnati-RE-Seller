import React from 'react';
import { Text, TextProps, StyleSheet, TextStyle, Pressable, StyleProp } from 'react-native';
import theme from '../../theme';

type Variant = keyof typeof theme.typography.variants;

type TypographyProps = TextProps & {
  variant?: Variant;
  fontFamily?: keyof typeof theme.typography.fontFamily;
  style?: StyleProp<TextStyle>;
  children: React.ReactNode;
  onPress?: () => void;
};

const allowedFontWeights = [
  'normal', 'bold', '100', '200', '300', '400', '500', '600', '700', '800', '900',
  100, 200, 300, 400, 500, 600, 700, 800, 900
];

const Typography: React.FC<TypographyProps> = ({
  variant = 'textMd',
  fontFamily = theme.typography.defaultFontFamily,
  style,
  children,
  onPress,
  ...rest
}) => {
  const variantStyle = theme.typography.variants[variant] || {};
  
  // Helper function to get font family with fallback
  const getFontFamily = (fontKey: keyof typeof theme.typography.fontFamily) => {
    const font = theme.typography.fontFamily[fontKey];
    return font || 'System'; // fallback to System font
  };
  
  const family = getFontFamily(fontFamily as keyof typeof theme.typography.fontFamily);
  let fontWeight: TextStyle['fontWeight'] = 'normal';
  if (
    typeof variantStyle.fontWeight === 'string' &&
    allowedFontWeights.includes(variantStyle.fontWeight)
  ) {
    fontWeight = variantStyle.fontWeight as TextStyle['fontWeight'];
  } else if (
    typeof variantStyle.fontWeight === 'string' &&
    !isNaN(Number(variantStyle.fontWeight)) &&
    allowedFontWeights.includes(String(variantStyle.fontWeight))
  ) {
    fontWeight = String(variantStyle.fontWeight) as TextStyle['fontWeight'];
  }

  const textComponent = (
    <Text
      style={[
        {
          fontFamily: family,
          fontSize: variantStyle.fontSize,
          lineHeight: variantStyle.lineHeight,
          fontWeight,
        },
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress}>
        {textComponent}
      </Pressable>
    );
  }

  return textComponent;
};

export default Typography; 
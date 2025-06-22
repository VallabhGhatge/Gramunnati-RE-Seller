import React from 'react';
import { Image, ImageSourcePropType, Animated } from 'react-native';
import logo from '../logo.png';

interface LogoProps {
  height?: number;
  width?: number;
  animated?: boolean;
}

function Logo1({ height = 40, width = 40, animated = false }: LogoProps) {
  const scaleValue = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    if (animated) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(scaleValue, {
            toValue: 1.2,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(scaleValue, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [animated, scaleValue]);

  const ImageComponent = animated ? Animated.Image : Image;

  return (
    <ImageComponent 
      source={logo as ImageSourcePropType} 
      style={{ 
        height,
        width,
        resizeMode: 'contain',
        ...(animated && { transform: [{ scale: scaleValue }] }),
      }} 
    />
  );
}

export default Logo1;

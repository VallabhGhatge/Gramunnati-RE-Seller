import React from 'react';
import { Dimensions, Platform, StyleSheet } from 'react-native';
import Svg, { Defs, RadialGradient, Stop, Rect } from 'react-native-svg';

interface GradientBackgroundProps {
  height?: number;
}

const GradientBackground: React.FC<GradientBackgroundProps> = ({ height = 400 }) => {
  const { width: svgWidth } = Dimensions.get('window');
  const svgHeight = height;

  return (
    <Svg
      height={svgHeight}
      width={svgWidth}
      style={[StyleSheet.absoluteFill]}
    >
      <Defs>
        <RadialGradient
          id="grad"
          cx="0%"
          cy="0%"
          rx={Platform.OS === 'android' ? "300%" : "262.95%"}
          ry={Platform.OS === 'android' ? "100%" : "98.855%"}
          fx="50%"
          fy="0%"
        >
          <Stop offset="0%" stopColor="#014a1e" stopOpacity="1" />
          <Stop offset="60%" stopColor="#3d740c" stopOpacity="1" />
          <Stop offset="85%" stopColor="#3d740c" stopOpacity="1" />
          <Stop offset="100%" stopColor="#41770c" stopOpacity="1" />
        </RadialGradient>
      </Defs>
      <Rect x="0" y="0" width={svgWidth} height={svgHeight} fill="url(#grad)" />
    </Svg>
  );
};

export default GradientBackground;

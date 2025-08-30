import * as React from 'react';
import Svg, { Path } from 'react-native-svg';

const DownArrow = ({ 
  width = 20, 
  height = 20, 
  color = "#717680", 
  style 
}: { 
  width?: number; 
  height?: number; 
  color?: string; 
  style?: any; 
}) => (
  <Svg width={width} height={height} viewBox="0 0 20 20" fill="none" style={style}>
    <Path
      d="M5 7.5L10 12.5L15 7.5"
      stroke={color}
      strokeWidth={1.66667}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export default DownArrow; 
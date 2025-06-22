import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface CheckIconProps {
  color?: string;
  size?: number;
}

const CheckIcon: React.FC<CheckIconProps> = ({ color = '#073318', size = 12 }) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 12 12" fill="none">
      <Path
        d="M10 3L4.5 8.5L2 6"
        stroke={color}
        strokeWidth={1.6666}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default CheckIcon; 
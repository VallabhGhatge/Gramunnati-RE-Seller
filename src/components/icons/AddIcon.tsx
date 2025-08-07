import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface AddIconProps {
  size?: number;
  color?: string;
}

const AddIcon: React.FC<AddIconProps> = ({ size = 20, color = "white" }) => {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
    >
      <Path
        d="M10 4.16699V15.8337M4.16667 10.0003H15.8333"
        stroke={color}
        strokeWidth="1.67"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default AddIcon; 
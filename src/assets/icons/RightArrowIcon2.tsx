import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface RightArrowIcon2Props {
  width?: number;
  height?: number;
  color?: string;
}

const RightArrowIcon2: React.FC<RightArrowIcon2Props> = ({ 
  width = 9, 
  height = 18, 
  color = "#181D27" 
}) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 9 18" fill="none">
      <Path 
        d="M0.911562 17.6695C0.721562 17.6695 0.531563 17.5995 0.381563 17.4495C0.0915625 17.1595 0.0915625 16.6795 0.381563 16.3895L6.9016 9.8695C7.3816 9.3895 7.3816 8.6095 6.9016 8.1295L0.381563 1.60953C0.0915625 1.31953 0.0915625 0.839531 0.381563 0.549531C0.671562 0.259531 1.15156 0.259531 1.44156 0.549531L7.9616 7.0695C8.4716 7.5795 8.7616 8.2695 8.7616 8.9995C8.7616 9.7295 8.4816 10.4195 7.9616 10.9295L1.44156 17.4495C1.29156 17.5895 1.10156 17.6695 0.911562 17.6695Z" 
        fill={color}
      />
    </Svg>
  );
};

export default RightArrowIcon2;

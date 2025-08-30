import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface RightArrowIconProps {
  width?: number;
  height?: number;
  color?: string;
}

const RightArrowIcon: React.FC<RightArrowIconProps> = ({ 
  width = 14, 
  height = 14, 
  color = "#073318" 
}) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 14 14" fill="none">
      <Path 
        d="M1.16667 6.99984H12.8333M12.8333 6.99984L7 1.1665M12.8333 6.99984L7 12.8332" 
        stroke={color}
        strokeWidth="1.67" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default RightArrowIcon;

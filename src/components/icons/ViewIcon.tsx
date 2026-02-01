import React from 'react';
import { Svg, Path } from 'react-native-svg';

interface ViewIconProps {
  size?: number;
  color?: string;
}

const ViewIcon: React.FC<ViewIconProps> = ({ size = 24, color = '#717680' }) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 9.5C10.07 9.5 8.5 11.07 8.5 13C8.5 14.93 10.07 16.5 12 16.5C13.93 16.5 15.5 14.93 15.5 13C15.5 11.07 13.93 9.5 12 9.5ZM12 15C11.17 15 10.5 14.33 10.5 13.5C10.5 12.67 11.17 12 12 12C12.83 12 13.5 12.67 13.5 13.5C13.5 14.33 12.83 15 12 15Z" fill={color} />
      <Path d="M12 5C7 5 2.73 8.11 1 12.5C2.73 16.89 7 20 12 20C17 20 21.27 16.89 23 12.5C21.27 8.11 17 5 12 5ZM12 18C8.24 18 4.83 15.61 3.25 12.5C4.83 9.39 8.24 7 12 7C15.76 7 19.17 9.39 20.75 12.5C19.17 15.61 15.76 18 12 18Z" fill={color} />
    </Svg>
  );
};

export default ViewIcon;


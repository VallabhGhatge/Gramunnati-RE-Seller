import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface PersonCardIconProps {
  width?: number;
  height?: number;
  strokeColor?: string;
  accentColor?: string;
}

const PersonCardIcon: React.FC<PersonCardIconProps> = ({ 
  width = 24, 
  height = 24, 
  strokeColor = "#073318",
  accentColor = "#B2D534"
}) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
      <Path 
        d="M17 21H7C3 21 2 20 2 16V8C2 4 3 3 7 3H17C21 3 22 4 22 8V16C22 20 21 21 17 21Z" 
        stroke={strokeColor} 
        strokeWidth="1.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      <Path 
        d="M14 8H19" 
        stroke={accentColor} 
        strokeWidth="1.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      <Path 
        d="M15 12H19" 
        stroke={accentColor} 
        strokeWidth="1.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      <Path 
        d="M17 16H19" 
        stroke={accentColor} 
        strokeWidth="1.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      <Path 
        d="M8.50141 11.2919C9.50104 11.2919 10.3114 10.4815 10.3114 9.48186C10.3114 8.48223 9.50104 7.67188 8.50141 7.67188C7.50177 7.67188 6.69141 8.48223 6.69141 9.48186C6.69141 10.4815 7.50177 11.2919 8.50141 11.2919Z" 
        stroke={accentColor} 
        strokeWidth="1.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      <Path 
        d="M12 16.3317C11.86 14.8817 10.71 13.7417 9.26 13.6117C8.76 13.5617 8.25 13.5617 7.74 13.6117C6.29 13.7517 5.14 14.8817 5 16.3317" 
        stroke={accentColor} 
        strokeWidth="1.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default PersonCardIcon;

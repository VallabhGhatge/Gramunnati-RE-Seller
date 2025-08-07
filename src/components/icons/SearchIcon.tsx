import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface SearchIconProps {
  active?: boolean;
  size?: number;
}

const SearchIcon: React.FC<SearchIconProps> = ({ active = false, size = 20 }) => {
  const strokeColor = active ? '#073318' : '#717680';
  
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
    >
      <Path
        d="M17.5 17.5L13.875 13.875M15.8333 9.16667C15.8333 12.8486 12.8486 15.8333 9.16667 15.8333C5.48477 15.8333 2.5 12.8486 2.5 9.16667C2.5 5.48477 5.48477 2.5 9.16667 2.5C12.8486 2.5 15.8333 5.48477 15.8333 9.16667Z"
        stroke={strokeColor}
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default SearchIcon; 
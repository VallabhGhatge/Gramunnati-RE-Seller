import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface EnquiriesIconProps {
  active?: boolean;
  size?: number;
}

const EnquiriesIcon: React.FC<EnquiriesIconProps> = ({ active = false, size = 24 }) => {
  if (active) {
    return (
      <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
      >
        <Path
          d="M9 22H15C20 22 22 20 22 15V9C22 4 20 2 15 2H9C4 2 2 4 2 9V15C2 20 4 22 9 22Z"
          fill="#073318"
        />
        <Path
          d="M7.75 12L10.58 14.83L16.25 9.17"
          stroke="#B2D534"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    );
  }

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
    >
      <Path
        d="M9 22H15C20 22 22 20 22 15V9C22 4 20 2 15 2H9C4 2 2 4 2 9V15C2 20 4 22 9 22Z"
        stroke="#717680"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M7.75 12L10.58 14.83L16.25 9.17"
        stroke="#717680"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default EnquiriesIcon;


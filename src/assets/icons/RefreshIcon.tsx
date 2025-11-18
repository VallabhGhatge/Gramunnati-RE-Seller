import React from 'react';
import { Svg, Path, G, Defs, ClipPath, Rect } from 'react-native-svg';

interface RefreshIconProps {
  size?: number;
  color?: string;
}

const RefreshIcon: React.FC<RefreshIconProps> = ({ 
  size = 20, 
  color = '#073318' 
}) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <G clipPath="url(#clip0_4042_1011)">
        <Path
          d="M0.833374 3.33331V8.33332M0.833374 8.33332H5.83337M0.833374 8.33332L4.70004 4.69998C5.59566 3.80391 6.70368 3.14932 7.92071 2.79729C9.13774 2.44527 10.4241 2.40727 11.6598 2.68686C12.8955 2.96645 14.0402 3.55451 14.9872 4.39616C15.9341 5.23782 16.6524 6.30564 17.075 7.49998M19.1667 16.6666V11.6666M19.1667 11.6666H14.1667M19.1667 11.6666L15.3 15.3C14.4044 16.1961 13.2964 16.8506 12.0794 17.2027C10.8623 17.5547 9.57596 17.5927 8.34028 17.3131C7.10459 17.0335 5.95987 16.4455 5.01293 15.6038C4.06598 14.7621 3.34768 13.6943 2.92504 12.5"
          stroke={color}
          strokeWidth="1.67"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_4042_1011">
          <Rect width="20" height="20" fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default RefreshIcon;

import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface DashLogoProps {
  width?: number;
  height?: number;
  color?: string;
}

const DashLogo: React.FC<DashLogoProps> = ({ 
  width = 76, 
  height = 24, 
  color = "#B2D534" 
}) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 76 24" fill="none">
      {/* Left square */}
      <Path 
        d="M23.4032 0.177734H0V23.8222H23.4032V0.177734Z" 
        fill={color}
      />
      {/* Middle circle */}
      <Path 
        d="M38.0001 23.8222C44.4627 23.8222 49.7016 18.5291 49.7016 11.9999C49.7016 5.47072 44.4627 0.177734 38.0001 0.177734C31.5374 0.177734 26.2984 5.47072 26.2984 11.9999C26.2984 18.5291 31.5374 23.8222 38.0001 23.8222Z" 
        fill={color}
      />
      {/* Right circle */}
      <Path 
        d="M64.2985 23.8222C70.7611 23.8222 76 18.5291 76 11.9999C76 5.47072 70.7611 0.177734 64.2985 0.177734C57.8359 0.177734 52.5968 5.47072 52.5968 11.9999C52.5968 18.5291 57.8359 23.8222 64.2985 23.8222Z" 
        fill={color}
      />
    </Svg>
  );
};

export default DashLogo;

import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface BuildingIconProps {
  width?: number;
  height?: number;
  strokeColor?: string;
  accentColor?: string;
}

const BuildingIcon: React.FC<BuildingIconProps> = ({ 
  width = 24, 
  height = 24, 
  strokeColor = "#073318",
  accentColor = "#B2D534"
}) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
      <Path 
        d="M12.4987 22.0003H4.07875C2.91875 22.0003 1.96875 21.0703 1.96875 19.9303V5.09035C1.96875 2.47035 3.91875 1.28035 6.30875 2.45035L10.7487 4.63035C11.7087 5.10035 12.4987 6.35035 12.4987 7.41035V22.0003Z" 
        stroke={strokeColor} 
        strokeWidth="1.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      <Path 
        d="M21.97 15.0619V18.8419C21.97 21.0019 20.97 22.0019 18.81 22.0019H12.5V10.4219L12.97 10.5219L17.47 11.5319L19.5 11.9819C20.82 12.2719 21.9 12.9519 21.96 14.8719C21.97 14.9319 21.97 14.9919 21.97 15.0619Z" 
        stroke={strokeColor} 
        strokeWidth="1.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      <Path 
        d="M5.5 9H8.97" 
        stroke={accentColor} 
        strokeWidth="1.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      <Path 
        d="M5.5 13H8.97" 
        stroke={accentColor} 
        strokeWidth="1.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      <Path 
        d="M17.4687 11.5295V14.7495C17.4687 15.9895 16.4588 16.9995 15.2188 16.9995C13.9786 16.9995 12.9688 15.9895 12.9688 14.7495V10.5195L17.4687 11.5295Z" 
        stroke={strokeColor} 
        strokeWidth="1.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      <Path 
        d="M21.9587 14.8713C21.8987 16.0513 20.9188 17.0014 19.7188 17.0014C18.4786 17.0014 17.4688 15.9913 17.4688 14.7513V11.5312L19.4988 11.9812C20.8188 12.2712 21.8987 12.9513 21.9587 14.8713Z" 
        stroke={strokeColor} 
        strokeWidth="1.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default BuildingIcon;

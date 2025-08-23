import React from 'react';
import { Svg, Path } from 'react-native-svg';

interface EditIconProps {
  size?: number;
  color?: string;
}

const EditIcon: React.FC<EditIconProps> = ({ size = 20, color = '#717680' }) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <Path d="M11.7166 7.51667L12.4833 8.28333L4.93325 15.8333H4.16659V15.0667L11.7166 7.51667ZM14.7166 2.5C14.5083 2.5 14.2916 2.58333 14.1333 2.74167L12.6083 4.26667L15.7333 7.39167L17.2583 5.86667C17.5833 5.54167 17.5833 5.01667 17.2583 4.69167L15.3083 2.74167C15.1416 2.575 14.9333 2.5 14.7166 2.5ZM11.7166 5.15833L2.49992 14.375V17.5H5.62492L14.8416 8.28333L11.7166 5.15833Z" fill={color} />
    </Svg>
  );
};

export default EditIcon; 
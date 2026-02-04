import React from 'react';
import Svg, { Path } from 'react-native-svg';

const CheckIcon: React.FC<any> = ({ height = 8.5, width = 12, color = "#073318" }) => {
    return (
        <Svg width={width} height={height} viewBox="0 0 10 8" fill="none">
            <Path 
                d="M9 1L3.5 6.5L1 4" 
                stroke={color}
                strokeWidth={1.6666}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </Svg>
    );
};

export default CheckIcon;
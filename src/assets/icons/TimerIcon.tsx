import React from 'react';
import Svg, { Path } from 'react-native-svg';
import { ViewStyle } from 'react-native';

interface LogoProps {
    style?: ViewStyle;
}

const TimerIcon: React.FC<LogoProps> = ({height=126, width=126}:any) => {
    return (
        <Svg width={width} height={height} viewBox="0 0 126 126" fill="none">
            <Path 
                d="M63 0.5C28.5625 0.5 0.5 28.5625 0.5 63C0.5 97.4375 28.5625 125.5 63 125.5C97.4375 125.5 125.5 97.4375 125.5 63C125.5 28.5625 97.4375 0.5 63 0.5ZM90.1875 85.3125C89.3125 86.8125 87.75 87.625 86.125 87.625C85.3125 87.625 84.5 87.4375 83.75 86.9375L64.375 75.375C59.5625 72.5 56 66.1875 56 60.625V35C56 32.4375 58.125 30.3125 60.6875 30.3125C63.25 30.3125 65.375 32.4375 65.375 35V60.625C65.375 62.875 67.25 66.1875 69.1875 67.3125L88.5625 78.875C90.8125 80.1875 91.5625 83.0625 90.1875 85.3125Z" 
                fill="#073318"
            />
        </Svg>
    );
};

export default TimerIcon;

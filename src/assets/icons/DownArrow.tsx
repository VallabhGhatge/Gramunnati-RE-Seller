import * as React from 'react';
import Svg, { Path } from 'react-native-svg';

const DownArrow = ({ style }: { style?: any }) => (
  <Svg width={20} height={20} viewBox="0 0 20 20" fill="none" style={style}>
    <Path
      d="M5 7.5L10 12.5L15 7.5"
      stroke="#717680"
      strokeWidth={1.66667}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export default DownArrow; 
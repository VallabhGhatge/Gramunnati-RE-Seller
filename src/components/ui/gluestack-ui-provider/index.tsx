import React, {useEffect, useState} from 'react';
import {config} from './config';
import {View, ViewProps} from 'react-native';
import {OverlayProvider} from '@gluestack-ui/overlay';
import {ToastProvider} from '@gluestack-ui/toast';
import {useColorScheme} from 'nativewind';

export function GluestackUIProvider({
  mode,
  ...props
}: {
  mode?: 'light' | 'dark';
  children?: React.ReactNode;
  style?: ViewProps['style'];
}) {
  const {colorScheme, setColorScheme} = useColorScheme();
  const [currentMode, setCurrentMode] = useState<'light' | 'dark'>(
    mode || 'light',
  );

  // Effect to handle external mode changes coming from props
  useEffect(() => {
    if (mode) {
      setCurrentMode(mode);
      setColorScheme(mode);
    }
  }, [mode, setColorScheme]);

  // Effect to handle system color scheme changes when no explicit mode is provided
  useEffect(() => {
    if (!mode && colorScheme) {
      setCurrentMode(colorScheme as 'light' | 'dark');
    }
  }, [colorScheme, mode]);

  return (
    <View
      style={[
        config[currentMode],
        {flex: 1, height: '100%', width: '100%'},
        props.style,
      ]}>
      <OverlayProvider>
        <ToastProvider>{props.children}</ToastProvider>
      </OverlayProvider>
    </View>
  );
}

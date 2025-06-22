import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { StatusBar, Platform, AppState, AppStateStatus, View, StyleSheet } from 'react-native';
import { useColorScheme } from 'nativewind';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type StatusBarStyle = 'light-content' | 'dark-content' | 'default';

interface StatusBarContextType {
  setStatusBarStyle: (style: StatusBarStyle) => void;
  setStatusBarColor: (color: string) => void;
  setStatusBarTranslucent: (translucent: boolean) => void;
  resetStatusBar: () => void;
  statusBarHeight: number;
  statusBarColor: string;
  statusBarStyle: StatusBarStyle;
  isStatusBarTranslucent: boolean;
}

// Create the context with default values
const StatusBarContext = createContext<StatusBarContextType | undefined>(undefined);

interface StatusBarProviderProps {
  children: ReactNode;
  defaultColor?: string;
  defaultStyle?: StatusBarStyle;
  defaultTranslucent?: boolean;
}

export const StatusBarProvider: React.FC<StatusBarProviderProps> = ({
  children,
  defaultColor: propDefaultColor,
  defaultStyle: propDefaultStyle,
  defaultTranslucent: propDefaultTranslucent,
}) => {
  const { colorScheme } = useColorScheme();
  const isDarkMode = colorScheme === 'dark';
  const insets = useSafeAreaInsets();

  // Default values based on theme and platform
  const defaultStyle = propDefaultStyle || (isDarkMode ? 'light-content' : 'dark-content');
  const defaultColor = propDefaultColor || (isDarkMode ? '#181818' : '#FFFFFF');
  const defaultTranslucent = propDefaultTranslucent ?? Platform.OS === 'android'; // Use nullish coalescing
  
  // Current status bar state
  const [barStyle, setBarStyle] = useState<StatusBarStyle>(defaultStyle);
  const [backgroundColor, setBackgroundColor] = useState<string>(defaultColor);
  const [translucent, setTranslucent] = useState<boolean>(defaultTranslucent);
  const [statusBarHeight, setStatusBarHeight] = useState<number>(insets?.top || 0);
  
  // Track if we're using custom values or defaults
  const [isCustomStyle, setIsCustomStyle] = useState(false);
  const [isCustomColor, setIsCustomColor] = useState(false);
  // const [isCustomTranslucent, setIsCustomTranslucent] = useState(false);
  
  // Track app state for proper updates
  const [appState, setAppState] = useState(AppState.currentState);

  // Update status bar height when insets change
  useEffect(() => {
    if (insets?.top !== undefined) {
      setStatusBarHeight(insets.top);
    }
  }, [insets]);

  // Update when app state changes
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        // Re-apply settings when app becomes active again
        applyStatusBarSettings();
      }
      setAppState(nextAppState);
    });
    
    return () => {
      subscription.remove();
    };
  }, [barStyle, backgroundColor, translucent]);
  
  // Update defaults when theme changes
  useEffect(() => {
    if (!isCustomStyle) {
      setBarStyle(isDarkMode ? 'light-content' : 'dark-content');
    }
    
    if (!isCustomColor) {
      setBackgroundColor(isDarkMode ? '#181818' : '#FFFFFF');
    }
  }, [isDarkMode, isCustomStyle, isCustomColor]);
  
  // Function to apply status bar settings
  const applyStatusBarSettings = () => {
    try {
      StatusBar.setBarStyle(barStyle, true);
      
      if (Platform.OS === 'android') {
        StatusBar.setBackgroundColor(backgroundColor, true);
        StatusBar.setTranslucent(translucent);
      }
    } catch (error) {
      console.error('Failed to update status bar:', error);
    }
  };

  // Apply status bar changes
  useEffect(() => {
    // Apply settings with a small delay to ensure proper rendering
    const timer = setTimeout(applyStatusBarSettings, 10);
    
    return () => clearTimeout(timer);
  }, [barStyle, backgroundColor, translucent, appState]);
  
  // Context value functions
  const setStatusBarStyle = (style: StatusBarStyle) => {
    setBarStyle(style);
    setIsCustomStyle(true);
  };
  
  const setStatusBarColor = (color: string) => {
    setBackgroundColor(color);
    setIsCustomColor(true);
  };
  
  const setStatusBarTranslucent = (value: boolean) => {
    setTranslucent(value);
    // setIsCustomTranslucent(true);
  };
  
  const resetStatusBar = () => {
    setBarStyle(defaultStyle);
    setBackgroundColor(defaultColor);
    setTranslucent(defaultTranslucent);
    setIsCustomStyle(false);
    setIsCustomColor(false);
    // setIsCustomTranslucent(false);
  };
  
  const contextValue: StatusBarContextType = {
    setStatusBarStyle,
    setStatusBarColor,
    setStatusBarTranslucent,
    resetStatusBar,
    statusBarHeight,
    statusBarColor: backgroundColor,
    statusBarStyle: barStyle,
    isStatusBarTranslucent: translucent
  };
  
  return (
    <StatusBarContext.Provider value={contextValue}>
      {/* Base StatusBar component */}
      <StatusBar
        animated={true}
        barStyle={barStyle}
        backgroundColor={Platform.OS === 'android' ? backgroundColor : 'transparent'}
        translucent={translucent}
      />
      
      {/* For iOS, render a View with the background color that matches the status bar area */}
      {Platform.OS === 'ios' && (
        <View 
          style={[
            styles.iosStatusBarBackground, 
            { 
              backgroundColor: backgroundColor,
              height: statusBarHeight
            }
          ]} 
        />
      )}
      
      {children}
    </StatusBarContext.Provider>
  );
};

const styles = StyleSheet.create({
  iosStatusBarBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1
  }
});

// Custom hook for using the status bar context
export const useStatusBar = (): StatusBarContextType => {
  const context = useContext(StatusBarContext);
  
  if (!context) {
    throw new Error('useStatusBar must be used within a StatusBarProvider');
  }
  
  return context;
};
import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Animated, 
  Dimensions, 
  Platform, 
  AccessibilityInfo,
  TouchableWithoutFeedback
} from 'react-native';
import NetInfo, { NetInfoState, NetInfoSubscription } from '@react-native-community/netinfo';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getColorWithOpacity } from '../components/common/Common';

// Define TypeScript interfaces
interface NetworkContextState {
  isConnected: boolean | null;
  isInternetReachable: boolean | null;
  connectionType: string | null;
  isInitialized: boolean;
}

interface NetworkProviderProps {
  children: ReactNode;
  notificationPosition?: 'top' | 'bottom';
  dismissible?: boolean;
  bannerStyle?: object;
  textStyle?: object;
  offlineText?: string;
  onlineText?: string;
  showOnlineStatus?: boolean;
  animationDuration?: number;
  onConnectionChange?: (state: NetworkContextState) => void;
  connectionCheckInterval?: number;
  retryCount?: number;
}

// Default initial state
const defaultNetworkState: NetworkContextState = {
  isConnected: null,
  isInternetReachable: null,
  connectionType: null,
  isInitialized: false
};

// Create context with initial default values
const NetworkContext = createContext<NetworkContextState>(defaultNetworkState);

export const useNetworkConnection = (): NetworkContextState => useContext(NetworkContext);

export const NetworkConnectionProvider: React.FC<NetworkProviderProps> = ({
  children,
  notificationPosition = 'top',
  dismissible = true,
  bannerStyle = {},
  textStyle = {},
  offlineText = 'No Internet Connection',
  onlineText = 'Back Online',
  showOnlineStatus = true,
  animationDuration = 300,
  onConnectionChange,
  connectionCheckInterval = 5000,
  retryCount = 3
}) => {
  const [networkState, setNetworkState] = useState<NetworkContextState>(defaultNetworkState);
  const [visible, setVisible] = useState<boolean>(false);
  const [showOnline, setShowOnline] = useState<boolean>(false);
  const [lastConnectionState, setLastConnectionState] = useState<boolean | null>(null);
  
  const insets = useSafeAreaInsets();

  // Track if component is mounted to prevent state updates after unmount
  const isMounted = useRef<boolean>(true);
  
  // For connection retries
  const retryAttempts = useRef<number>(0);
  const retryTimeout = useRef<NodeJS.Timeout | null>(null);
  
  // Animation refs to avoid memory leaks
  const animationRef = useRef<Animated.CompositeAnimation | null>(null);
  const hideTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  // Get screen dimensions for positioning
  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
  
  // Calculate initial position for animation
  const getInitialPosition = () => {
    return notificationPosition === 'top' ? -100 : screenHeight;
  };
  
  // Animation value
  const translateYValue = useRef(new Animated.Value(getInitialPosition())).current;
  
  // Get status bar height
  const statusBarHeight = Platform.OS === 'android' ? insets.top : 
  (Platform.OS === 'ios' ? insets.top || 44 : 0);

  // Function to check connection with retries
  const checkConnection = async (): Promise<NetInfoState> => {
    try {
      const state = await NetInfo.fetch();
      retryAttempts.current = 0;
      return state;
    } catch (error) {
      console.warn('Error checking network state:', error);
      
      if (retryAttempts.current < retryCount) {
        retryAttempts.current += 1;
        return new Promise((resolve) => {
          if (retryTimeout.current) clearTimeout(retryTimeout.current);
          
          retryTimeout.current = setTimeout(async () => {
            resolve(await checkConnection());
          }, 1000); // Retry after 1 second
        });
      }
      
      // Return a fallback state if all retries failed
      return {
        isConnected: false,
        isInternetReachable: false,
        type: 'unknown',
        details: null
      };
    }
  };

  // Update network state and handle connection changes
  const handleNetworkChange = (state: NetInfoState) => {
    if (!isMounted.current) return;

    const newState: NetworkContextState = {
      isConnected: state.isConnected,
      isInternetReachable: state.isInternetReachable,
      connectionType: state.type,
      isInitialized: true
    };
    
    setNetworkState(newState);
    
    // Notify listener if provided
    if (onConnectionChange) {
      onConnectionChange(newState);
    }
    
    // If connection state has changed, update last state
    if (state.isConnected !== lastConnectionState) {
      setLastConnectionState(state.isConnected);
      
      // Show "back online" message if coming from offline state
      if (state.isConnected === true && lastConnectionState === false) {
        setShowOnline(true);
      }
    }
  };
  
  // Setup network monitoring on component mount
  useEffect(() => {
    let unsubscribe: NetInfoSubscription | null = null;
    let periodicCheck: NodeJS.Timeout | null = null;
    
    const setupNetworkMonitoring = async () => {
      try {
        // Initial check
        const initialState = await checkConnection();
        handleNetworkChange(initialState);
        
        // Subscribe to network state updates
        unsubscribe = NetInfo.addEventListener(handleNetworkChange);
        
        // Set up periodic checks for more reliable connectivity detection
        periodicCheck = setInterval(async () => {
          try {
            const state = await checkConnection();
            
            // Only update if there's a change in reachability or connection
            if (state.isInternetReachable !== networkState.isInternetReachable ||
                state.isConnected !== networkState.isConnected) {
              handleNetworkChange(state);
            }
          } catch (error) {
            console.warn('Error in periodic network check:', error);
          }
        }, connectionCheckInterval);
      } catch (error) {
        console.error('Failed to initialize network monitoring:', error);
        
        // Set to offline state if initialization fails
        handleNetworkChange({
          isConnected: false,
          isInternetReachable: false,
          type: 'unknown',
          details: null
        });
      }
    };
    
    setupNetworkMonitoring();

    // Clean up resources on unmount
    return () => {
      isMounted.current = false;
      
      if (unsubscribe) unsubscribe();
      if (periodicCheck) clearInterval(periodicCheck);
      if (retryTimeout.current) clearTimeout(retryTimeout.current);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      if (animationRef.current) animationRef.current.stop();
    };
  }, []);

  // Show the snackbar notification
  const showSnackbar = () => {
    setVisible(true);
    
    // Calculate the target position based on position preference
    const toValue = notificationPosition === 'top' ? 
      (statusBarHeight + 8) : // Add padding after status bar 
      (screenHeight - 60 - insets.bottom); // Account for bottom inset too
    
    if (animationRef.current) {
      animationRef.current.stop();
    }
    
    animationRef.current = Animated.timing(translateYValue, {
      toValue: toValue,
      duration: animationDuration,
      useNativeDriver: true,
    });
    
    animationRef.current.start();
  };
  
  // Hide the snackbar notification
  const hideSnackbar = () => {
    if (!isMounted.current) return;
    
    const toValue = notificationPosition === 'top' ? -100 : (screenHeight + 100);
    
    if (animationRef.current) {
      animationRef.current.stop();
    }
    
    animationRef.current = Animated.timing(translateYValue, {
      toValue: toValue,
      duration: animationDuration,
      useNativeDriver: true,
    });
    
    animationRef.current.start(() => {
      if (isMounted.current) {
        setVisible(false);
      }
    });
  };

  // Handle notification visibility based on connection state
  useEffect(() => {
    if (!networkState.isInitialized) return;
    
    // Handle offline state
    if (networkState.isConnected === false) {
      setShowOnline(false);
      showSnackbar();
      
      // Announce to screen readers
      if (Platform.OS === 'ios' || Platform.OS === 'android') {
        AccessibilityInfo.announceForAccessibility(offlineText);
      }
    } 
    // Handle online state
    else if (showOnline && showOnlineStatus && networkState.isConnected === true) {
      showSnackbar();
      
      // Announce to screen readers
      if (Platform.OS === 'ios' || Platform.OS === 'android') {
        AccessibilityInfo.announceForAccessibility(onlineText);
      }
      
      // Auto-hide the online notification after 2 seconds
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      
      hideTimerRef.current = setTimeout(() => {
        hideSnackbar();
        setShowOnline(false);
      }, 2000);
    } 
    // Hide notification if visible but should no longer be shown
    else if (visible && networkState.isConnected !== false && !showOnline) {
      hideSnackbar();
    }
  }, [networkState.isConnected, showOnline, visible, networkState.isInitialized]);

  const handleDismiss = (): void => {
    if (dismissible) {
      hideSnackbar();
    }
  };

  // Determine text and color based on connection state and showOnline flag
  const notificationText = !networkState.isConnected ? offlineText : onlineText;
  const backgroundColor = !networkState.isConnected ? getColorWithOpacity('#ff3b30') :  getColorWithOpacity('#4cd964');


  return (
    <NetworkContext.Provider value={networkState}>
      {children}
      {visible && (
        <Animated.View
          style={[
            styles.snackbar,
            {
              transform: [{translateY: translateYValue}],
              position: 'absolute',
              left: 16,
              right: 16,
              width: screenWidth - 32, // Add side margins for snackbar appearance
            },
            {
              // backgroundColor: !networkState.isConnected
              //   ? 'rgba(255, 59, 48, 0.9)' // Red with 90% opacity
              //   : 'rgba(76, 217, 100, 0.9)', // Green with 90% opacity
              backgroundColor
            },
            bannerStyle,
          ]}
          accessibilityRole="alert"
          accessibilityLiveRegion="assertive">
          <TouchableWithoutFeedback
            onPress={handleDismiss}
            disabled={!dismissible}>
            <View style={styles.snackbarContent}>
              <Text
                style={[styles.text, textStyle]}
                accessibilityLabel={notificationText}
                numberOfLines={2}>
                {notificationText}
              </Text>
            </View>
          </TouchableWithoutFeedback>
        </Animated.View>
      )}
    </NetworkContext.Provider>
  );
};

const styles = StyleSheet.create({
  snackbar: {
    borderRadius: 4,
    minHeight: 48,
    paddingVertical: 6,
    paddingHorizontal: 6,
    zIndex: 9999,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.27,
    shadowRadius: 4.65,

    ...(Platform.OS === 'ios' ? {
      backgroundColor: 'transparent',
      backdropFilter: 'blur(10px)',
    } : {})

  },
  snackbarContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 36,
  },
  text: {
    color: 'white',
    fontWeight: '500',
    textAlign: 'center',
    fontSize: 14,
  }
});
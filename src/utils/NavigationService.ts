// Create a new file at utils/NavigationService.ts
import { createRef } from 'react';
import { 
  NavigationContainerRef, 
  StackActions, 
  CommonActions 
} from '@react-navigation/native';
import { MainStackParamList } from '../navigation/MainStackNavigator';

// Create a navigation ref that can be used outside of components
export const navigationRef = createRef<NavigationContainerRef<MainStackParamList>>();

/**
 * Navigation service to allow navigation from outside of React components
 */
export const NavigationService = {
  /**
   * Navigate to a route in the application
   * @param name Screen name
   * @param params Parameters to pass to the screen
   */
  navigate: (name: keyof MainStackParamList, params?: any) => {
    if (navigationRef.current) {
      // Delay slightly to ensure navigation is ready
      setTimeout(() => {
        if (navigationRef.current && navigationRef.current.isReady()) {
          navigationRef.current.navigate(name, params);
        } else {
          console.warn('Navigation attempted before navigator was ready');
        }
      }, 0);
    } else {
      console.warn('Cannot navigate. Navigation reference is not set');
    }
  },

  /**
   * Go back to the previous screen
   */
  goBack: () => {
    if (navigationRef.current) {
      navigationRef.current.goBack();
    } else {
      console.warn('Cannot go back. Navigation reference is not set');
    }
  },

  /**
   * Reset the navigation state to the provided state
   * @param routeName Name of the route to reset to
   * @param params Parameters to pass to the route
   */
  reset: (routeName: keyof MainStackParamList, params?: any) => {
    if (navigationRef.current) {
      navigationRef.current.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: routeName as string, params }],
        })
      );
    } else {
      console.warn('Cannot reset navigation. Navigation reference is not set');
    }
  },

  /**
   * Push a new route onto the navigation stack
   * @param name Screen name
   * @param params Parameters to pass to the screen
   */
  push: (name: keyof MainStackParamList, params?: any) => {
    if (navigationRef.current) {
      navigationRef.current.dispatch(StackActions.push(name as string, params));
    } else {
      console.warn('Cannot push route. Navigation reference is not set');
    }
  },
};
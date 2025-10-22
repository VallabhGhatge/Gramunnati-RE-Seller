import React, { useEffect } from 'react';
import {enableScreens} from 'react-native-screens';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {AuthProvider} from './src/context/AuthContext';
import {LanguageProvider} from './src/context/LanguageContext';
import AppNavigator from './src/navigation/AppNavigator';
import {GluestackUIProvider} from './src/components/ui/gluestack-ui-provider';
import {Provider} from 'react-redux';
import {persistor, store} from './src/redux/store';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {PersistGate} from 'redux-persist/integration/react';
import {NetworkConnectionProvider} from './src/context/NetworkConnectionProvider';
import {StatusBarProvider} from './src/context/StatusBarContext';
import UserDataInitializer from './src/components/common/UserDataInitializer';
import './src/i18n'; // Import i18n configuration

enableScreens();

const App = () => {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <AuthProvider>
          <LanguageProvider>
            <GestureHandlerRootView>
              <GluestackUIProvider>
                <SafeAreaProvider>
                  <StatusBarProvider>
                    <NetworkConnectionProvider
                      notificationPosition="top"
                      dismissible={true}
                      showOnlineStatus={true}
                      offlineText="No Internet Connection Available"
                      onlineText="Connection Restored">
                      <UserDataInitializer>
                        <AppNavigator />
                      </UserDataInitializer>
                    </NetworkConnectionProvider>
                  </StatusBarProvider>
                </SafeAreaProvider>
              </GluestackUIProvider>
            </GestureHandlerRootView>
          </LanguageProvider>
        </AuthProvider>
      </PersistGate>
    </Provider>
  );
};

export default App;

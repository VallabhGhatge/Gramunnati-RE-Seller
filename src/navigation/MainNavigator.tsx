import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { createBottomTabNavigator, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import HomeScreen from '../screens/HomeScreen';
import OrdersScreen from '../screens/OrdersScreen';
import WeatherScreen from '../screens/WeatherScreen';
import BagScreen from '../screens/BagScreen';
import ProfileScreen from '../screens/ProfileScreen';
// If you haven't installed these, run: npm install react-native-vector-icons
// import Ionicons from 'react-native-vector-icons/Ionicons';
// import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
// import Feather from 'react-native-vector-icons/Feather';

const Tab = createBottomTabNavigator();

function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  return (
    <View style={styles.tabBarContainer}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        // Always use string for label
        const label = typeof options.tabBarLabel === 'string'
          ? options.tabBarLabel
          : typeof options.title === 'string'
          ? options.title
          : route.name;

        const isFocused = state.index === index;

        // Center Weather tab
        if (route.name === 'Weather') {
          return (
            <View key={route.key} style={styles.centerTabWrapper}>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityState={isFocused ? { selected: true } : {}}
                accessibilityLabel={options.tabBarAccessibilityLabel}
                onPress={() => navigation.navigate(route.name)}
                style={styles.centerTabButton}
                activeOpacity={0.8}
              >
                <View style={styles.centerCircle}>
                  <Text style={styles.centerTemp}>29°</Text>
                </View>
                <Text style={[styles.tabLabel, isFocused && styles.focusedLabel, { marginTop: 4, textDecorationLine: 'underline' }]}>Temp. Today</Text>
              </TouchableOpacity>
            </View>
          );
        }

        // Icon selection (fallback to emoji if vector icons are missing)
        let icon;
        if (route.name === 'Home') {
          icon = <Text style={{ fontSize: 24, color: isFocused ? '#183D1B' : '#7A7A7A' }}>🏠</Text>;
        } else if (route.name === 'Orders') {
          icon = <Text style={{ fontSize: 24, color: isFocused ? '#183D1B' : '#7A7A7A' }}>📦</Text>;
        } else if (route.name === 'Bag') {
          icon = <Text style={{ fontSize: 24, color: isFocused ? '#183D1B' : '#7A7A7A' }}>🛍️</Text>;
        } else if (route.name === 'Profile') {
          icon = <Text style={{ fontSize: 24, color: isFocused ? '#183D1B' : '#7A7A7A' }}>👤</Text>;
        }

        return (
          <TouchableOpacity
            key={route.key}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            onPress={() => navigation.navigate(route.name)}
            style={styles.tabButton}
            activeOpacity={0.8}
          >
            {icon}
            <Text style={[styles.tabLabel, isFocused && styles.focusedLabel, route.name === 'Bag' && styles.bagLabel]}>{label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function MainNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      tabBar={props => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarLabel: 'Home' }} />
      <Tab.Screen name="Orders" component={OrdersScreen} options={{ tabBarLabel: 'Orders' }} />
      <Tab.Screen name="Weather" component={WeatherScreen} options={{ tabBarLabel: 'Temp. Today' }} />
      <Tab.Screen name="Bag" component={BagScreen} options={{ tabBarLabel: 'Bag' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: 'Profile' }} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBarContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    height: 80,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 10,
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingBottom: Platform.OS === 'ios' ? 20 : 10,
    paddingHorizontal: 8,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  tabLabel: {
    fontSize: 14,
    color: '#7A7A7A',
    marginTop: 2,
  },
  focusedLabel: {
    color: '#183D1B',
    fontWeight: 'bold',
  },
  bagLabel: {
    color: '#183D1B',
    fontWeight: 'bold',
  },
  centerTabWrapper: {
    flex: 1,
    alignItems: 'center',
    marginTop: -30,
  },
  centerTabButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#4B8F29', // fallback for linear-gradient
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  centerTemp: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
  },
});

export default MainNavigator;

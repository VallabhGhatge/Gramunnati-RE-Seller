import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MainNavigator from './MainNavigator';
import AddProductScreen from '../screens/AddProductScreen';
import BasicDetailsScreen from '../screens/BasicDetailsScreen';

export type MainStackParamList = {
  MainTabs: { screen?: string } | undefined;
  AddProduct: { 
    product?:any;
    productName?: string;
    category?: string;
    variants?: any[];
    originalProductId?: number;
  } | undefined;
  BasicDetails: undefined;
};

const Stack = createNativeStackNavigator<MainStackParamList>();

const MainStackNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={MainNavigator} />
      <Stack.Screen name="AddProduct" component={AddProductScreen} />
      <Stack.Screen name="BasicDetails" component={BasicDetailsScreen} />
    </Stack.Navigator>
  );
};

export default MainStackNavigator; 
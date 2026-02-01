import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MainNavigator from './MainNavigator';
import AddProductScreen from '../screens/AddProductScreen';
import BasicDetailsScreen from '../screens/BasicDetailsScreen';
import ShopDetailsScreen from '../screens/ShopDetailsScreen';
import ShopTimingsScreen from '../screens/ShopTimingsScreen';
import BankDetailsScreen from '../screens/BankDetailsScreen';
import OfferManagementScreen from '../screens/OfferManagementScreen';
import CreateOfferScreen from '../screens/CreateOfferScreen';
import OfferDetailScreen from '../screens/OfferDetailScreen';
import ComboManagementScreen from '../screens/ComboManagementScreen';
import CreateComboScreen from '../screens/CreateComboScreen';
import ComboDetailScreen from '../screens/ComboDetailScreen';
import OrderDetailsScreen from '../screens/OrderDetailsScreen';
import HelpAndSupportScreen from '../screens/HelpAndSupportScreen';
import RaiseComplaintScreen from '../screens/RaiseComplaintScreen';
import ComplaintDetailsScreen from '../screens/ComplaintDetailsScreen';
import LanguageSelectionScreen from '../screens/LanguageSelectionScreen';
import CategoryLicensesScreen from '../screens/CategoryLicensesScreen';
import AddCategoryScreen from '../screens/AddCategoryScreen';

export type MainStackParamList = {
  MainTabs: { 
    screen?: string;
    params?: {
      initialStatus?: string;
    };
  } | undefined;
  AddProduct: { 
    product?:any;
    productName?: string;
    category?: string;
    variants?: any[];
    originalProductId?: number;
    productCode?:string
  } | undefined;
  BasicDetails: undefined;
  ShopDetails: undefined;
  ShopTimings: undefined;
  BankDetails: undefined;
  OfferManagement: undefined;
  CreateOffer: undefined;
  OfferDetail: { offerId: number } | undefined;
  ComboManagement: undefined;
  CreateCombo: undefined;
  ComboDetail: { comboId: number } | undefined;
  OrderDetails: { orderId: string } | undefined;
  HelpAndSupport: undefined;
  RaiseComplaint: undefined;
  ComplaintDetails: { complaint: any } | undefined;
  LanguageSelection: undefined;
  CategoryLicenses: undefined;
  AddCategory: undefined;
};

const Stack = createNativeStackNavigator<MainStackParamList>();

const MainStackNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={MainNavigator} />
      <Stack.Screen name="AddProduct" component={AddProductScreen} />
      <Stack.Screen name="BasicDetails" component={BasicDetailsScreen} />
      <Stack.Screen name="ShopDetails" component={ShopDetailsScreen} />
      <Stack.Screen name="ShopTimings" component={ShopTimingsScreen} />
      <Stack.Screen name="BankDetails" component={BankDetailsScreen} />
      <Stack.Screen name="OfferManagement" component={OfferManagementScreen} />
      <Stack.Screen name="CreateOffer" component={CreateOfferScreen} />
      <Stack.Screen name="OfferDetail" component={OfferDetailScreen} />
      <Stack.Screen name="ComboManagement" component={ComboManagementScreen} />
      <Stack.Screen name="CreateCombo" component={CreateComboScreen} />
      <Stack.Screen name="ComboDetail" component={ComboDetailScreen} />
      <Stack.Screen name="OrderDetails" component={OrderDetailsScreen} />
      <Stack.Screen name="HelpAndSupport" component={HelpAndSupportScreen} />
      <Stack.Screen name="RaiseComplaint" component={RaiseComplaintScreen} />
      <Stack.Screen name="ComplaintDetails" component={ComplaintDetailsScreen} />
      <Stack.Screen name="LanguageSelection" component={LanguageSelectionScreen} />
      <Stack.Screen name="CategoryLicenses" component={CategoryLicensesScreen} />
      <Stack.Screen name="AddCategory" component={AddCategoryScreen} />
    </Stack.Navigator>
  );
};

export default MainStackNavigator; 
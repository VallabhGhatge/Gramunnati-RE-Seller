import React from 'react';
import { View, Text } from 'react-native';
import { useUserData } from '../hooks/useUserData';

const HomeScreen = () => {
  const { userData, isUserDataLoaded } = useUserData();

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Home Screen</Text>
      {isUserDataLoaded && userData && (
        <View style={{ marginTop: 20 }}>
          <Text>Welcome, {userData.name || userData.shop_name || 'Seller'}!</Text>
          <Text>Phone: {userData.phone}</Text>
          <Text>Email: {userData.email}</Text>
          {userData.shop_name && <Text>Shop: {userData.shop_name}</Text>}
        </View>
      )}
    </View>
  );
};

export default HomeScreen; 
import React, { useState, useRef } from 'react';
import { View, StyleSheet, FlatList, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import theme from '../../theme';
import Button from '../../components/ui/Button';
import SplashItem from '../../components/splash/SplashItem';
import { splashData } from '../../data/splashData';
import { AuthStackParamList } from '../../types/auth-stack-param.type';
import { useTranslation } from 'react-i18next';

const { width: screenWidth } = Dimensions.get('window');

const SwipeableSplashScreen = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef(null);
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const { t } = useTranslation();

  const onViewableItemsChanged = ({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  };

  const viewabilityConfig = {
    itemVisiblePercentThreshold: 50
  };

  const handleRemindLater = () => {
    // Handle remind me later action
    console.log('Remind me later pressed');
  };

  const handleSignIn = () => {
    navigation.navigate('LoginScreen');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.content}>
        {/* Pagination Indicators */}
        <View style={styles.pagination}>
          {splashData.map((_, index) => (
            <View
              key={index}
              style={[
                styles.paginationDot,
                {
                  backgroundColor: index === currentIndex
                    ? theme.colors.primary?.[600]
                    : index <= currentIndex
                      ? theme.colors.primary?.[600]
                      : theme.colors.gray?.[300] || '#d1d5db'
                }
              ]}
            />
          ))}
        </View>

        {/* Carousel */}
        <FlatList
          ref={flatListRef}
          data={splashData}
          renderItem={({ item }) => <SplashItem item={item} />}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          bounces={false}
          scrollEventThrottle={16}
          getItemLayout={(_, index) => ({
            length: screenWidth,
            offset: screenWidth * index,
            index,
          })}
        />

        {/* Bottom Buttons */}
        <View style={styles.bottomButtons}>
          <Button
            variant='secondary'
            title={t('splash.remindLater')}
            onPress={handleRemindLater}
          />
          <Button
            title={t('splash.signInSignUp')}
            onPress={handleSignIn}
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  content: {
    flex: 1,
  },
  pagination: {
    position: 'absolute',
    top: 10,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 22,
    gap: 8,
    zIndex: 1,
  },
  paginationDot: {
    width: '50%',
    height: 4,
    borderRadius: 2,
  },
  bottomButtons: {
    position: 'absolute',
    bottom: 20,
    width: '100%',
    paddingHorizontal: 22,
    paddingBottom: 14,
    gap: 12,
  },
});

export default SwipeableSplashScreen;
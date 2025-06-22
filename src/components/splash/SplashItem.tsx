import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, ImageBackground, Dimensions, Animated } from 'react-native';
import Typography from '../ui/Typography';
import WeatherWidget from './WeatherWidget';
import { SplashItem as SplashItemType } from '../../data/splashData';
import theme from '../../theme';
import { useTranslation } from 'react-i18next';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface SplashItemProps {
  item: SplashItemType;
}

const SplashItem = ({ item }: SplashItemProps) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;
  const { t } = useTranslation();

  useEffect(() => {
    // Reset animations when item changes
    fadeAnim.setValue(0);
    slideAnim.setValue(20);

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, [item]); // Add item as dependency to re-run animation when item changes

  return (
    <View style={styles.container}>
      <ImageBackground
        source={item.image}
        style={styles.slide}
        imageStyle={styles.imageStyle}
      >
        <View style={styles.overlay}>
          <Animated.View 
            style={[
              styles.slideContent,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            {/* Main Content */}
            <View style={styles.mainContent}>
              <View style={styles.titleContainer}>
                <Typography variant='displayLg' style={styles.title}>
                  {t(item.titleKey)}{' '}
                  <Typography variant='displayLg' style={styles.highlighted}>
                    {t(item.highlightedTextKey)}
                  </Typography>
                  {item.trailingTitleKey && (
                    <Typography variant='displayLg' style={styles.title}>
                      {"\n"}{t(item.trailingTitleKey)}
                    </Typography>
                  )}
                </Typography>
                {item.subtitleKey && (
                  <Typography variant='textSm' style={{ color: 'white', fontWeight: '500', marginTop: 12 }}>
                    {t(item.subtitleKey)}
                  </Typography>
                )}
              </View>
            </View>

            {/* Bottom Section */}
            <View style={styles.bottomSection}>
              {item.factTextKey && item.factDetailKey && (
                <View style={styles.factRow}>
                  <Typography variant='textXs' style={styles.factTextStyle}>
                    {t(item.factTextKey)}
                  </Typography>
                  <View style={styles.factDivider} />
                  <Typography variant='textXs' style={styles.factDetailStyle}>
                    {t(item.factDetailKey)}
                  </Typography>
                </View>
              )}
              {item.showWeather && <WeatherWidget />}
            </View>
          </Animated.View>
        </View>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: screenWidth,
    height: screenHeight,
  },
  slide: {
    width: '100%',
    height: '100%',
  },
  imageStyle: {
    resizeMode: 'cover',
    width: '100%',
    height: '100%',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  slideContent: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 50,
  },
  mainContent: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  titleContainer: {
    marginBottom: 16,
  },
  title: {
    fontWeight: '700',
    color: 'white',
  },
  highlighted: {
    backgroundColor: theme.colors.secondary[600],
    color: theme.colors.gray?.[900] || '#1a1a1a',
    paddingHorizontal: 8,
    paddingVertical: 2,
    fontWeight: '700',
  },
  bottomSection: {
    marginBottom: 200,
  },
  factRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    justifyContent: 'space-between',
  },
  factTextStyle: {
    color: 'white',
    fontWeight: '600',
    fontSize: 12,
  },
  factDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.5)',
    flex: 1,
    marginLeft: 6,
    marginRight: 6
  },
  factDetailStyle: {
    color: 'white',
    fontWeight: '400',
    fontSize: 12,
    opacity: 0.8,
    textAlign: 'right',
  },
});

export default SplashItem; 
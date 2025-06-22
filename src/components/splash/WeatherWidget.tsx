import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const WeatherWidget = () => (
  <View style={styles.weatherWidget}>
    <View style={styles.weatherForecast}>
      <View style={styles.weatherItem}>
        <Text style={styles.weatherLabel}>Now</Text>
        <Text style={styles.weatherIcon}>☀️</Text>
        <Text style={styles.weatherTemp}>21°</Text>
      </View>
      <View style={styles.weatherItem}>
        <Text style={styles.weatherLabel}>10PM</Text>
        <Text style={styles.weatherIcon}>⛅</Text>
        <Text style={styles.weatherTemp}>21°</Text>
      </View>
      <View style={styles.weatherItem}>
        <Text style={styles.weatherLabel}>11PM</Text>
        <Text style={styles.weatherIcon}>🌧️</Text>
        <Text style={styles.weatherTemp}>19°</Text>
      </View>
      <View style={styles.weatherItem}>
        <Text style={styles.weatherLabel}>12AM</Text>
        <Text style={styles.weatherIcon}>☁️</Text>
        <Text style={styles.weatherTemp}>19°</Text>
      </View>
      <View style={styles.weatherItem}>
        <Text style={styles.weatherLabel}>1AM</Text>
        <Text style={styles.weatherIcon}>☀️</Text>
        <Text style={styles.weatherTemp}>19°</Text>
      </View>
    </View>
  </View>
);

const styles = StyleSheet.create({
  weatherWidget: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20
  },
  weatherForecast: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  weatherItem: {
    alignItems: 'center',
  },
  weatherLabel: {
    color: 'white',
    fontSize: 12,
    marginBottom: 8,
    opacity: 0.8,
  },
  weatherIcon: {
    fontSize: 20,
    marginBottom: 8,
  },
  weatherTemp: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default WeatherWidget; 
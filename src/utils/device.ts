import DeviceInfo from 'react-native-device-info';
import { storage } from '../hooks/useMMKVStorage';

const TRACKING_ID_KEY = 'TRACKING_ID';

// Generate a unique tracking ID that persists until app restart
export const getTrackingId = (): string => {
  let trackingId = storage.getString(TRACKING_ID_KEY);
  
  if (!trackingId) {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000000);
    trackingId = `${timestamp}-${random}`;
    storage.set(TRACKING_ID_KEY, trackingId);
  }
  
  return trackingId;
};

// Get the actual device ID
export const getDeviceId = async (): Promise<string> => {
  try {
    const uniqueId = await DeviceInfo.getUniqueId();
    return uniqueId;
  } catch (error) {
    console.error('Error getting device ID:', error);
    // Fallback to a random UUID if device ID cannot be obtained
    return 'unknown-device-' + Math.random().toString(36).substring(7);
  }
}; 
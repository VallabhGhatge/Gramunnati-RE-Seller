import { useState } from 'react';
import { Platform, PermissionsAndroid } from 'react-native';
import { pick, types } from '@react-native-documents/picker';

export type DocumentType = 'image' | 'pdf';

export interface DocumentResult {
  uri: string;
  type: string;
  name: string;
  size: number;
}

export const useDocumentPicker = () => {
  const [isLoading, setIsLoading] = useState(false);

  const requestStoragePermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
          {
            title: 'Storage Permission',
            message: 'App needs access to your storage to pick documents.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.error('Error requesting storage permission:', err);
        return false;
      }
    }
    return true;
  };

  const pickDocument = async (type: DocumentType): Promise<DocumentResult | null> => {
    try {
      setIsLoading(true);

      const hasPermission = await requestStoragePermission();
      if (!hasPermission) {
        throw new Error('Storage permission denied');
      }

      const allowedTypes = type === 'image' 
        ? [types.images] 
        : [types.pdf];

      const result = await pick({
        type: allowedTypes,
        copyTo: 'cachesDirectory',
      });

      if (result.length === 0) {
        return null;
      }

      const file = result[0];
      if (!file.uri || !file.type || !file.name || file.size === null) {
        throw new Error('Invalid file data received');
      }

      return {
        uri: file.uri,
        type: file.type,
        name: file.name,
        size: file.size,
      };
    } catch (error) {
      console.error('Error picking document:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    pickDocument,
    isLoading,
  };
}; 
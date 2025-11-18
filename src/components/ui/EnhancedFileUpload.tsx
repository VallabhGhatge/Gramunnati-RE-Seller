import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Image, Dimensions } from 'react-native';
import { pick, type DocumentPickerResponse } from '@react-native-documents/picker';
import Typography from './Typography';
import theme from '../../theme';
import UploadIcon from '../icons/UploadIcon';
import DocumentIcon from '../icons/DocumentIcon';
import TrashIcon from '../icons/TrashIcon';

interface DocumentFile {
  name: string;
  size: number;
  type: string;
  uri: string;
}

interface EnhancedFileUploadProps {
  onFileSelect: (files: DocumentFile[]) => void;
  maxSize?: number; // in MB
  allowedTypes?: string[];
  selectedFiles?: DocumentFile[] | null;
  onFileDelete?: (index: number) => void;
  isExistingFiles?: boolean;
  onImagePress?: () => void;
}

const { width: screenWidth } = Dimensions.get('window');

const EnhancedFileUpload: React.FC<EnhancedFileUploadProps> = ({
  onFileSelect,
  maxSize = 10,
  allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png','com.adobe.pdf', 'public.image'],
  selectedFiles = [],
  onFileDelete,
  isExistingFiles = false,
  onImagePress,
}) => {
  const [error, setError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});

  // Initialize progress for existing files
  useEffect(() => {
    if (isExistingFiles && selectedFiles && selectedFiles.length > 0) {
      const existingProgress: { [key: string]: number } = {};
      selectedFiles.forEach(file => {
        existingProgress[file.uri] = 100; // Mark existing files as 100% complete
      });
      setUploadProgress(existingProgress);
    }
  }, [isExistingFiles, selectedFiles]);

  const handleFilePick = async () => {
    setError(null);
    
    try {
      const result = await pick({
        type: allowedTypes,
        allowMultiple: true,
      });

      if (result && result.length > 0) {
        const newFiles: DocumentFile[] = result.map(file => ({
          name: file.name || '',
          size: file.size || 0,
          type: file.type || '',
          uri: file.uri || '',
        }));

        // Check file sizes
        for (const file of newFiles) {
          const fileSizeInMB = (file.size || 0) / (1024 * 1024);
          if (fileSizeInMB > maxSize) {
            setError(`File ${file.name} size must be less than ${maxSize}MB`);
            return;
          }
        }

        setError(null);
        
        // Simulate upload progress for new files
        newFiles.forEach(file => {
          simulateUploadProgress(file.uri);
        });

        // Add new files to existing ones
        const updatedFiles = [...(selectedFiles || []), ...newFiles];
        onFileSelect(updatedFiles);
      }
    } catch (err: any) {
      if (err.code !== 'DOCUMENT_PICKER_CANCELED') {
        setError('Error selecting file');
        console.error('Error picking document:', err);
      }
    }
  };

  const simulateUploadProgress = (fileUri: string) => {
    setUploadProgress(prev => ({ ...prev, [fileUri]: 0 }));
    
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        const currentProgress = prev[fileUri] || 0;
        if (currentProgress >= 100) {
          clearInterval(interval);
          return prev;
        }
        return { ...prev, [fileUri]: currentProgress + 10 };
      });
    }, 200);
  };

  const handleDeleteFile = (index: number) => {
    const updatedFiles = selectedFiles?.filter((_, i) => i !== index) || [];
    onFileSelect(updatedFiles);
    if (onFileDelete) {
      onFileDelete(index);
    }
  };

  const handleDeleteFirstFile = () => {
    // Since we only show the first file, deleting it removes the first file
    const updatedFiles = selectedFiles?.slice(1) || [];
    onFileSelect(updatedFiles);
    if (onFileDelete) {
      onFileDelete(0);
    }
  };

  const isImageFile = (file: DocumentFile) => {
    return file.type.startsWith('image/');
  };

    const renderUploadedFile = (file: DocumentFile, index: number, customDeleteHandler?: () => void) => {
    const progress = uploadProgress[file.uri] || 0;
    const isCompleted = progress >= 100 || isExistingFiles; // Show as completed if it's an existing file

    return (
      <View key={file.uri} style={styles.uploadedFileContainer}>
        <TouchableOpacity 
          style={styles.filePreview}
          onPress={isImageFile(file) && onImagePress ? onImagePress : undefined}
          activeOpacity={isImageFile(file) && onImagePress ? 0.8 : 1}
          disabled={!isImageFile(file) || !onImagePress}
        >
          {isImageFile(file) ? (
            <Image source={{ uri: file.uri }} style={styles.imagePreview} />
          ) : (
            <View style={styles.documentPreview}>
              <DocumentIcon size={24} color={theme.colors.gray[600]} />
            </View>
          )}
        </TouchableOpacity>
        
        {!isCompleted && (
          <View style={styles.progressOverlay}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>
            <Typography variant="textXs" style={styles.progressText}>
              {progress}%
            </Typography>
          </View>
        )}
        
        <TouchableOpacity 
          style={styles.deleteButton}
          onPress={customDeleteHandler || (() => handleDeleteFile(index))}
        >
          <TrashIcon size={16} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    );
  };

  const renderUploadArea = (isReplacing = false) => (
    <TouchableOpacity 
      style={[styles.uploadArea, error && styles.uploadAreaError]} 
      onPress={handleFilePick}
    >
      <UploadIcon size={24} color={theme.colors.gray[600]} />
      <Typography variant="textMd" style={styles.uploadText}>
        {isReplacing ? 'Click to replace' : 'Click to upload'}
      </Typography>
      <Typography variant="textSm" style={styles.supportedText}>
        PDF or JPG (max. {maxSize}MB)
      </Typography>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {!selectedFiles || selectedFiles.length === 0 ? (
        // Full width upload when no files
        <View style={styles.fullWidthUpload}>
          {renderUploadArea(false)}
        </View>
      ) : (
        // Split layout when files exist
        <View style={styles.mainContent}>
          {/* Left side - Uploaded file preview (30% width) */}
          <View style={styles.uploadedFilesSection}>
            <View style={styles.uploadedFilesContainer}>
              {renderUploadedFile(selectedFiles[0], 0, handleDeleteFirstFile)}
            </View>
            
            {/* File count badge */}
            {selectedFiles.length > 1 && (
              <View style={styles.fileCountBadge}>
                <Typography variant="textXs" style={styles.fileCountText}>
                  {selectedFiles.length}
                </Typography>
              </View>
            )}
          </View>

          {/* Right side - Upload area (70% width) */}
          <View style={styles.uploadSection}>
            {renderUploadArea(true)}
          </View>
        </View>
      )}
      
      {error && (
        <Typography variant="textXs" style={styles.errorText}>
          {error}
        </Typography>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  fullWidthUpload: {
    width: '100%',
  },
  mainContent: {
    flexDirection: 'row',
    gap: 12,
  },
  uploadedFilesSection: {
    width: '30%',
    position: 'relative',
  },
  uploadedFilesContainer: {
    backgroundColor: theme.colors.gray[100],
    borderRadius: 8,
    padding: 8,
    minHeight: 120,
  },
  uploadedFileContainer: {
    position: 'relative',
    marginBottom: 8,
  },
  filePreview: {
    width: '100%',
    height: 80,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  documentPreview: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.gray[50],
  },
  progressOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
  },
  progressBar: {
    width: '80%',
    height: 4,
    backgroundColor: theme.colors.gray[300],
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.success[600],
  },
     progressText: {
     color: '#FFFFFF',
     marginTop: 4,
     fontWeight: '600',
   },
  deleteButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: theme.colors.error[500],
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },

  fileCountBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: theme.colors.primary[800],
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
         borderColor: '#FFFFFF',
  },
     fileCountText: {
     color: '#FFFFFF',
     fontWeight: 'bold',
   },
  uploadSection: {
    width: '70%',
  },
  uploadArea: {
    borderWidth: 1,
    borderColor: theme.colors.gray[300],
    borderStyle: 'solid',
    borderRadius: 8,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    height: 120,
  },
  uploadAreaError: {
    borderColor: theme.colors.error[300],
  },
  uploadText: {
    color: theme.colors.primary[800],
    marginTop: 8,
    fontWeight: '800',
  },
  supportedText: {
    color: theme.colors.gray[500],
    marginTop: 4,
    fontWeight: 400,
  },
  errorText: {
    color: theme.colors.error[500],
    marginTop: 8,
    fontWeight: 500,
  },
});

export default EnhancedFileUpload; 
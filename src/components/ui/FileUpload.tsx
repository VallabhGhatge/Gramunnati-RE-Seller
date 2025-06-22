import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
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

interface FileUploadProps {
  onFileSelect: (file: DocumentFile[]) => void;
  maxSize?: number; // in MB
  allowedTypes?: string[];
  uploadProgress?: number;
  selectedFile?: DocumentFile[] | null;
  onFileDelete?: () => void;
}

const FileUpload: React.FC<FileUploadProps> = ({
  onFileSelect,
  maxSize = 10,
  allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'],
  uploadProgress = 0,
  selectedFile = null,
  onFileDelete,
}) => {
  const [error, setError] = useState<string | null>(null);

  const handleFilePick = async () => {
    // Clear any existing error when starting a new file selection
    setError(null);
    
    try {
      const result = await pick({
        type: allowedTypes,
        allowMultiple: false,
      });

      if (result && result.length > 0) {
        const file = result[0];
        // Check file size (convert bytes to MB)
        const fileSizeInMB = (file.size || 0) / (1024 * 1024);
        
        if (fileSizeInMB > maxSize) {
          setError(`File size must be less than ${maxSize}MB`);
          return;
        }

        setError(null);
        // Convert DocumentPickerResponse to DocumentFile
        const documentFile: DocumentFile[] = result.map(file => ({
          name: file.name || '',
          size: file.size || 0,
          type: file.type || '',
          uri: file.uri || '',
        }));
        onFileSelect(documentFile);
      }
    } catch (err: any) {
      if (err.code !== 'DOCUMENT_PICKER_CANCELED') {
        setError('Error selecting file');
        console.error('Error picking document:', err);
      }
    }
  };

  const handleDelete = () => {
    onFileSelect([]);
    setError(null);
    if (onFileDelete) {
      onFileDelete();
    }
  };

  const renderUploadProgress = () => {
    if (!selectedFile || selectedFile.length === 0) return null;

    const file = selectedFile[0];
    if (!file) return null;

    const uploadedSize = Math.floor(((file.size || 0) * uploadProgress) / 100);
    const totalSize = Math.floor((file.size || 0));
    const uploadStatus = uploadProgress === 100 ? 'Completed' : 'Uploading';

    return (
      <View style={styles.progressContainer}>
        <View style={styles.fileInfo}>
          <DocumentIcon size={20} color={theme.colors.gray[600]} />
          <View style={styles.fileDetails}>
            <Typography variant="textSm" style={styles.fileName}>
              {file.name}
            </Typography>
            <View style={styles.progressRow1}>
              <Typography variant="textXs" style={styles.fileSize}>
                {Math.floor(uploadedSize / 1024)} KB of {Math.floor(totalSize / 1024)} KB
              </Typography>
              <View style={styles.verticalDivider} />
              <Typography variant="textXs" style={[styles.uploadStatus, 
                { color: uploadProgress === 100 ? theme.colors.success[600] : theme.colors.gray[600] }]}>
                {uploadStatus}
              </Typography>
            </View>
          </View>
          <TouchableOpacity onPress={handleDelete}>
            <TrashIcon size={20} color={theme.colors.gray[400]} />
          </TouchableOpacity>
        </View>
        <View style={styles.progressRow}>
          <View style={styles.progressBarContainer}>
            <View style={[styles.progressBar, { width: `${uploadProgress}%` }]} />
          </View>
          <Typography variant="textXs" style={styles.progressText}>
            {uploadProgress}%
          </Typography>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {!selectedFile ? (
        <TouchableOpacity 
          style={[
            styles.uploadButton, 
            error && styles.uploadButtonError
          ]} 
          onPress={handleFilePick}
        >
          <UploadIcon size={24} color={theme.colors.gray[600]} />
          <Typography variant="textMd" style={styles.uploadText}>
            Click to upload
          </Typography>
          <Typography variant="textSm" style={styles.supportedText}>
            PDF or JPG (max. {maxSize}MB)
          </Typography>
        </TouchableOpacity>
      ) : (
        renderUploadProgress()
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
  uploadButton: {
    borderWidth: 1,
    borderColor: theme.colors.gray[300],
    borderStyle: 'solid',
    borderRadius: 8,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  uploadButtonError: {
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
    fontWeight:400
  },
  errorText: {
    color: theme.colors.error[500],
    marginTop: 4,
    fontWeight:500
  },
  progressContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  fileDetails: {
    flex: 1,
    marginLeft: 12,
    marginRight: 12,
    gap:4
  },
  fileName: {
    color: theme.colors.gray[900],
    fontWeight: '700',
  },
  fileSize: {
    color: theme.colors.gray[600],
    fontWeight:400
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    gap: 0,
    marginLeft: 32,
    marginTop:6 
  },
  progressRow1: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    gap: 4,
  },
  verticalDivider: {
    width: 1,
    height: 12,
    backgroundColor: theme.colors.gray[300],
    marginHorizontal: 4,
  },
  progressBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 8,
    flex: 1,
    backgroundColor: theme.colors.gray[200],
    borderRadius: 22,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    width: '0%',
    backgroundColor: theme.colors.success[700],
    borderRadius: 22,
  },
  progressText: {
    color: theme.colors.gray[600],
    marginLeft: 8,
    fontWeight:500
  },
  uploadStatus: {
    fontWeight: '600',
  },
});

export default FileUpload; 
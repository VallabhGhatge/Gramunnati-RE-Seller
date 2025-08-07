import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import Typography from './Typography';
import theme from '../../theme';
import DownArrow from '../../assets/icons/DownArrow';
import { useDispatch } from 'react-redux';
import { openSheet } from '../../redux/slices/common.slice';
import { SheetContentType } from '../../types/sheet-content.type';
import FileUpload from './FileUpload';


const EnhancedFileUpload: React.FC<any> = ({
  onFileSelect,
  maxSize = 10,
  allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'],
  uploadProgress = 0,
  selectedFile = null,
  onFileDelete,
  category = '',
  title = 'For pesticides',
  showAdditionalButton = true,
  onAdditionalDocument,
  additionalFiles = [],
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const dispatch = useDispatch();

  const handleAdditionalDocument = () => {
    dispatch(openSheet({
      contentType: SheetContentType.DOCUMENT_UPLOAD,
      contentProps: {
        category,
        onFileSelect: onAdditionalDocument,
        existingFiles: additionalFiles,
        maxSize,
        allowedTypes,
      }
    }));
  };

  return (
    <View style={styles.container}>
      {/* Header Section */}
      <TouchableOpacity 
        style={styles.headerSection} 
        onPress={() => setIsExpanded(!isExpanded)}
      >
        <Typography variant="textMd" style={styles.headerTitle}>
          {title}
        </Typography>
        <DownArrow 
          style={[
            styles.expandIcon, 
            { transform: [{ rotate: isExpanded ? '180deg' : '0deg' }] }
          ]} 
        />
      </TouchableOpacity>

      {/* Content Section */}
      {isExpanded && (
        <View style={styles.contentSection}>
          {/* Use the existing FileUpload component */}
          <FileUpload
            onFileSelect={onFileSelect}
            maxSize={maxSize}
            allowedTypes={allowedTypes}
            uploadProgress={uploadProgress}
            selectedFile={selectedFile}
            onFileDelete={onFileDelete}
          />
          
          {/* Additional Document Button */}
          {showAdditionalButton && (
            <TouchableOpacity 
              style={styles.additionalButton}
              onPress={handleAdditionalDocument}
            >
              <Typography variant="textMd" style={styles.additionalButtonText}>
                Upload other document
              </Typography>
            </TouchableOpacity>
          )}

          {/* Display Additional Files */}
          {additionalFiles && additionalFiles.length > 0 && (
            <View style={styles.additionalFilesContainer}>
              <Typography variant="textSm" style={styles.additionalFilesTitle}>
                Additional Documents ({additionalFiles.length})
              </Typography>
              {additionalFiles.map((file:any, index:any) => (
                <View key={index} style={styles.additionalFileItem}>
                  <Typography variant="textXs" style={styles.additionalFileName}>
                    {file.name}
                  </Typography>
                  <Typography variant="textXs" style={styles.additionalFileSize}>
                    {Math.floor((file.size || 0) / 1024)} KB
                  </Typography>
                </View>
              ))}
            </View>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
    overflow: 'hidden',
  },
  headerSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: theme.colors.gray[50],
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[200],
  },
  headerTitle: {
    color: theme.colors.gray[900],
    fontWeight: '600',
  },
  expandIcon: {
    color: theme.colors.gray[600],
  },
  contentSection: {
    padding: 16,
  },
  additionalButton: {
    borderWidth: 1,
    borderColor: theme.colors.primary[600],
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginTop: 12,
  },
  additionalButtonText: {
    color: theme.colors.primary[600],
    fontWeight: '600',
  },
  additionalFilesContainer: {
    marginTop: 12,
    padding: 12,
    backgroundColor: theme.colors.gray[50],
    borderRadius: 8,
  },
  additionalFilesTitle: {
    color: theme.colors.gray[700],
    fontWeight: '600',
    marginBottom: 8,
  },
  additionalFileItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  additionalFileName: {
    color: theme.colors.gray[600],
    flex: 1,
  },
  additionalFileSize: {
    color: theme.colors.gray[500],
  },
});

export default EnhancedFileUpload; 
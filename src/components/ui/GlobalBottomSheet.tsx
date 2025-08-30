import React from 'react';
import { View, StyleSheet, Modal, TouchableWithoutFeedback, Dimensions } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../redux/store';
import { closeSheet, getCallback } from '../../redux/slices/common.slice';
import { SheetContentType } from '../../types/sheet-content.type';
import VariantForm from './VariantForm';
import AdditionalDocumentModal from './AdditionalDocumentModal';
import theme from '../../theme';

const { height: screenHeight } = Dimensions.get('window');

const GlobalBottomSheet: React.FC = () => {
  const dispatch = useDispatch();
  const { isOpen, contentType, contentProps, config } = useSelector((state: RootState) => state.common.bottomSheet);

  const handleClose = () => {
    dispatch(closeSheet());
  };

  const getSheetHeight = () => {
    if (typeof config.height === 'number') {
      return config.height;
    }
    
    switch (config.height) {
      case 'small':
        return 40;
      case 'medium':
        return 50;
      case 'large':
        return 90;
      case 'full':
        return 100;
      
      default:
        return 80;
    }
  };

  const renderContent = () => {
    switch (contentType) {
      case SheetContentType.VARIANT_FORM:
        return <VariantForm 
          onSave={contentProps?.onSave} 
          productId={contentProps?.productId}
          variantData={contentProps?.variantData}
          isEditMode={contentProps?.isEditMode}
          isCopyMode={contentProps?.isCopyMode}
        />;
      case SheetContentType.DOCUMENT_UPLOAD:
        const onFileSelect = contentProps?.callbackId ? getCallback(contentProps.callbackId) : undefined;
        if (!onFileSelect) {
          console.warn('No callback found for document upload');
          return null;
        }
        return (
          <AdditionalDocumentModal
            visible={true}
            onClose={handleClose}
            onSave={onFileSelect}
            category={contentProps?.category || ''}
            isBottomSheet={true}
          />
        );
      default:
        return null;
    }
  };

  if (!isOpen) return null;

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <TouchableWithoutFeedback onPress={config.closeOnOverlayPress ? handleClose : undefined}>
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.modalContent, { height: `${getSheetHeight()}%` }]}>
              {renderContent()}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    // Remove maxHeight and minHeight to allow dynamic height
  },
});

export default GlobalBottomSheet; 
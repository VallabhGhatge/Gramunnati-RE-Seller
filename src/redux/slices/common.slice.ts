import { createSlice } from '@reduxjs/toolkit';
import { SheetContentType, SheetConfig } from '../../types/sheet-content.type';

// Callback registry to avoid storing functions in Redux
let callbackRegistry: { [key: string]: (documentName: string, file: any[]) => void } = {};
let callbackIdCounter = 0;

export const generateCallbackId = () => `callback_${++callbackIdCounter}`;

export const registerCallback = (id: string, callback: (documentName: string, file: any[]) => void) => {
  callbackRegistry[id] = callback;
};

export const getCallback = (id: string): ((documentName: string, file: any[]) => void) | undefined => {
  return callbackRegistry[id];
};

export const unregisterCallback = (id: string) => {
  delete callbackRegistry[id];
};

export interface CommonState {
  bottomSheet: {
    isOpen: boolean;
    contentType: SheetContentType;
    contentProps: {
      category?: string;
      callbackId?: string;
      [key: string]: any;
    };
    config: SheetConfig;
  };
}

export const initialState: CommonState = {
  bottomSheet: {
    isOpen: false,
    contentType: SheetContentType.NONE, 
    contentProps: {},
    config: {
      height: 'medium',
      showOverlay: true,
      closeOnOverlayPress: true,
    },
  }
};

const commonSlice = createSlice({
  name: 'common',
  initialState,
  reducers: {
    setSheetState: (state, action) => {
      state.bottomSheet = {
        ...state.bottomSheet,
        ...action.payload,
      };
    },
    openSheet: (state, action) => {
      const { contentType, contentProps = {}, config = {} } = action.payload;
      
      // Extract callback and replace with callbackId
      let serializableContentProps = { ...contentProps };
      if (contentProps.onFileSelect && typeof contentProps.onFileSelect === 'function') {
        const callbackId = generateCallbackId();
        registerCallback(callbackId, contentProps.onFileSelect);
        serializableContentProps.callbackId = callbackId;
        delete serializableContentProps.onFileSelect;
      }
      
      state.bottomSheet = {
        isOpen: true,
        contentType,
        contentProps: serializableContentProps,
        config: {
          height: 'medium',
          showOverlay: true,
          closeOnOverlayPress: true,
          ...config,
        },
      };
    },
    closeSheet: (state) => {
      // Clean up callback when closing
      if (state.bottomSheet.contentProps.callbackId) {
        unregisterCallback(state.bottomSheet.contentProps.callbackId);
      }
      state.bottomSheet.isOpen = false;
      state.bottomSheet.contentType = SheetContentType.NONE;
      state.bottomSheet.contentProps = {};
    }
  },
});

export const {
  setSheetState,
  openSheet,
  closeSheet,
} = commonSlice.actions;

export default commonSlice.reducer;

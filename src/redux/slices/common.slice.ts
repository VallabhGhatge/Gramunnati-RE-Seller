import { createSlice } from '@reduxjs/toolkit';
import { SheetContentType } from '../../types/sheet-content.type';


export interface CommonState {
  bottomSheet: {
    isOpen: boolean;
    contentType: SheetContentType;
    contentProps: any;
  };
}

export const initialState: CommonState = {
  bottomSheet: {
    isOpen: false,
    contentType: SheetContentType.NONE, 
    contentProps: {},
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
      const { contentType, contentProps = {} } = action.payload;
      state.bottomSheet = {
        isOpen: true,
        contentType,
        contentProps,
      };
    },
    closeSheet: (state) => {
      state.bottomSheet.isOpen = false;
      state.bottomSheet.contentType = SheetContentType.NONE;
    }
  },
});

export const {
  setSheetState,
  openSheet,
  closeSheet,
} = commonSlice.actions;

export default commonSlice.reducer;

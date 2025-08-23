import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UserData {
  id: number;
  phone: string;
  email: string;
  role: string;
  name?: string;
  shop_name?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  gst_number?: string;
  pan_number?: string;
  bank_details?: any;
  created_at: string;
  updated_at: string;
  sellerProfile?:any
}

interface AuthState {
  isAuthenticated: boolean;
  userData: UserData | null;
}

const initialState: AuthState = {
  isAuthenticated: false,
  userData: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthenticated: (state, action: PayloadAction<boolean>) => {
      state.isAuthenticated = action.payload;
    },
    setUserData: (state, action: PayloadAction<UserData>) => {
      state.userData = action.payload;
    },
    clearUserData: (state) => {
      state.userData = null;
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.userData = null;
    },
  },
});

export const { setAuthenticated, setUserData, clearUserData, logout } = authSlice.actions;
export default authSlice.reducer; 
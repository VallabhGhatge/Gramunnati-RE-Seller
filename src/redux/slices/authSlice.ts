import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UserData {
  sellerId: number;
  basicDetails: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  shopDetails: {
    sellerType: string;
    currentStep: number;
    status: string;
    remarks: string;
    address: {
      recipientName: string;
      addressLine1: string;
      addressLine2?: string;
      city: string;
      district: string;
      state: string;
      country: string;
      postalCode: string;
      village: string;
      phone: string;
    };
  };
  bankDetails: {
    holderName: string;
    accountNo: string;
    ifsc: string;
    bankName: string;
    cancelledCheque?: {
      id: number;
      type: string;
      name: string | null;
      url: string;
      uploadedBy: number;
      createdAt: string;
    };
  };
  shopTimings: Array<{
    day: string;
    opensAt: string;
    closesAt: string;
  }>;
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
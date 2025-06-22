export interface OnboardingStepResponse {
  md: Record<string, any>;
  r: {
    data: {
      currentStep: number;
      status: 'IN_PROGRESS' | 'COMPLETED';
      remarks: string | null;
      sellerType: 'PRODUCT' | 'SERVICE' | null;
      user: {
        first_name: string;
        last_name: string;
        email: string;
      } | null;
      address: any | null;
      bankDetails: any | null;
      operatingHours: any[];
      documents: any[];
      productSeller: {
        id: number;
        productCategories: string[];
        udyogAadhar: string;
        gstNumber: string;
      } | null;
      serviceSeller: any | null;
    };
  };
  s: {
    s: boolean;
    m: string;
    c: number;
  };
}

export interface ProfileRequest {
  md: {
    trackingId: string;
  };
  r: {
    firstName: string;
    lastName: string;
    email: string;
    sellerType: 'PRODUCT' | 'SERVICE';
  };
}

export interface CategoriesRequest {
  md: {
    trackingId: string;
  };
  r: {
    productCategories: string[];
  };
}

export interface ShopAddressRequest {
  md: {
    trackingId: string;
  };
  r: {
    shopName: string;
    addressLine1: string;
    village: string;
    state: string;
    district: string;
    pinCode: string;
  };
}

export interface BankDetailsRequest {
  md: {
    trackingId: string;
  };
  r: {
    holderName: string;
    accountNo: string;
    ifsc: string;
    bankName: string;
  };
}

export type ProductCategory = 'SEEDS' | 'FERTILIZERS' | 'PESTICIDES';

export interface OperatingHoursRequest {
  md: {
    trackingId: string;
  };
  r: {
    days: string[];
    opensAt: string;
    closesAt: string;
  };
}

export interface ClinicDetailsRequest {
  md: {
    trackingId: string;
  };
  r: {
    aadhaarNumber: string;
    clinicName: string;
    clinicAddress: string;
    village: string;
    state: string;
    district: string;
    pinCode: string;
  };
} 
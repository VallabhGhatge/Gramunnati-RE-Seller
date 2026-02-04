export interface RejectedStep {
  step: number;
  reason: string;
  rejectedAt: string;
}

export interface OnboardingStepResponse {
  md: Record<string, any>;
  r: {
    data: {
      currentStep: number;
      status: 'IN_PROGRESS' | 'COMPLETED' | 'ON_HOLD' | 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED';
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
        productCategories: Array<{
          status: string;
          category: string;
        }>;
        udyogAadhar: string;
        gstNumber: string;
      } | null;
      serviceSeller: any | null;
      rejectedSteps?: RejectedStep[];
      totalRejectedSteps?: number;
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

interface Category {
  category: string;
  governmentCertificateId?: number;
  productCertificateIds?: number[];
}

export interface CategoriesRequest {
  md: {
    trackingId: string;
  };
  r: {
    categories: Category[];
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
    operatingHours: Array<{
      day: string;
      opensAt: string;
      closesAt: string;
    }>;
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

export interface CertificateUploadResponse {
  md: Record<string, any>;
  r: {
    data: {
      id: number;
      url: string;
      type: 'GOVERNMENT_CERTIFICATE' | 'PRODUCT_CERTIFICATE';
      category: string;
    };
  };
  s: {
    s: boolean;
    m: string;
    c: number;
  };
}

export interface AdditionalDocument {
  name: string;
  file: DocumentFile;
  uploadProgress: number;
  certificateId?: number;
}

export interface DocumentFile {
  name: string;
  size: number;
  type: string;
  uri: string;
}

export interface CategoryDocuments {
  category: string;
  governmentCertificate?: {
    file: DocumentFile;
    uploadProgress: number;
    certificateId?: number;
  };
  additionalDocuments: AdditionalDocument[];
} 
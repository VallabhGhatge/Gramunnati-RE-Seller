export interface ComplaintFile {
  id: number;
  url: string;
  complaintId: number;
  uploadedAt: string;
}

export interface Complaint {
  id: number;
  ticketId: string;
  ticketCategory: string;
  orderId: number;
  paymentId: number;
  description: string;
  complaintType: string[];
  assignedToId: number | null;
  raisedBySeller: boolean;
  sellerId: number;
  buyerId: number | null;
  status: 'PENDING' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  dateRaised: string;
  files: ComplaintFile[];
  internalComments: any[];
  assignedTo: any;
  buyer: any;
}

export interface ComplaintsListResponse {
  md: any;
  r: {
    data: Complaint[];
  };
  s: {
    s: boolean;
    m: string;
    c: number;
  };
}

export interface CreateComplaintRequest {
  ticketId?: string;
  ticketCategory: string;
  orderId: string;
  paymentId: string;
  description: string;
  complaintType?: string;
  files?: any[];
}

export interface CreateComplaintResponse {
  md: any;
  r: {
    data: Complaint;
  };
  s: {
    s: boolean;
    m: string;
    c: number;
  };
}

export const COMPLAINT_CATEGORIES = [
  'Product Issue',
  'Delivery Issue',
  'Payment Issue',
  'Payout not received',
  'Order Issue',
  'Account Issue',
  'Technical Issue',
  'Other'
] as const;

export type ComplaintCategory = typeof COMPLAINT_CATEGORIES[number];

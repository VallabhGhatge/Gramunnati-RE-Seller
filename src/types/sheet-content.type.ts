export enum SheetContentType{
    NONE = 'NONE',
    DOCUMENT_UPLOAD = 'DOCUMENT_UPLOAD',
    VARIANT_FORM = 'VARIANT_FORM'
}

export interface SheetConfig {
  height?: 'small' | 'medium' | 'large' | 'full' | number; // number for custom height in percentage
  showOverlay?: boolean;
  closeOnOverlayPress?: boolean;
}

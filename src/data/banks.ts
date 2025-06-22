// Master data for all Indian banks
// Source: RBI and public lists (abbreviated for brevity, expand as needed)

export interface BankOption {
  label: string;
  value: string;
}

export const bankOptions: BankOption[] = [
  { label: 'State Bank of India', value: 'SBI' },
  { label: 'Punjab National Bank', value: 'PNB' },
  { label: 'Bank of Baroda', value: 'BOB' },
  { label: 'ICICI Bank', value: 'ICICI' },
  { label: 'HDFC Bank', value: 'HDFC' },
  { label: 'Axis Bank', value: 'AXIS' },
  { label: 'Kotak Mahindra Bank', value: 'KOTAK' },
  { label: 'Canara Bank', value: 'CANARA' },
  { label: 'Union Bank of India', value: 'UNION' },
  { label: 'Bank of India', value: 'BOI' },
  { label: 'Central Bank of India', value: 'CBI' },
  { label: 'Indian Bank', value: 'INDIAN' },
  { label: 'Indian Overseas Bank', value: 'IOB' },
  { label: 'UCO Bank', value: 'UCO' },
  { label: 'IDBI Bank', value: 'IDBI' },
  { label: 'Yes Bank', value: 'YES' },
  { label: 'IndusInd Bank', value: 'INDUSIND' },
  { label: 'Federal Bank', value: 'FEDERAL' },
  { label: 'South Indian Bank', value: 'SIB' },
  { label: 'RBL Bank', value: 'RBL' },
  { label: 'Bandhan Bank', value: 'BANDHAN' },
  { label: 'Dhanlaxmi Bank', value: 'DHANLAXMI' },
  { label: 'Karur Vysya Bank', value: 'KVB' },
  { label: 'Karnataka Bank', value: 'KARNATAKA' },
  { label: 'City Union Bank', value: 'CUB' },
  { label: 'Jammu & Kashmir Bank', value: 'JKB' },
  { label: 'Saraswat Bank', value: 'SARASWAT' },
  { label: 'Punjab & Sind Bank', value: 'PSB' },
  { label: 'IDFC FIRST Bank', value: 'IDFC' },
  { label: 'AU Small Finance Bank', value: 'AU' },
  { label: 'Equitas Small Finance Bank', value: 'EQUITAS' },
  { label: 'Ujjivan Small Finance Bank', value: 'UJJIVAN' },
  { label: 'ESAF Small Finance Bank', value: 'ESAF' },
  { label: 'Suryoday Small Finance Bank', value: 'SURYODAY' },
  { label: 'North East Small Finance Bank', value: 'NESFB' },
  { label: 'Fincare Small Finance Bank', value: 'FINCARE' },
  { label: 'Utkarsh Small Finance Bank', value: 'UTKARSH' },
  { label: 'Shivalik Small Finance Bank', value: 'SHIVALIK' },
  { label: 'Standard Chartered Bank', value: 'SCB' },
  { label: 'HSBC Bank', value: 'HSBC' },
  { label: 'Deutsche Bank', value: 'DEUTSCHE' },
  { label: 'DBS Bank', value: 'DBS' },
  { label: 'Citi Bank', value: 'CITI' },
  { label: 'Bank of Maharashtra', value: 'BOM' },
  { label: 'Dena Bank', value: 'DENA' },
  { label: 'Vijaya Bank', value: 'VIJAYA' },
  // ...add all other scheduled banks as needed
]; 
export interface FacturXParty {
  name: string;
  street: string;
  city: string;
  postcode: string;
  country: string;
  siret?: string;
  vatId?: string;
  email?: string;
}

export interface FacturXLine {
  id: string;
  name: string;
  quantity: number;
  unitCode: string;
  unitPrice: number;
  lineTotal: number;
  vatRate: number;
  vatCategoryCode: string;
}

export interface FacturXTaxBreakdown {
  basisAmount: number;
  taxAmount: number;
  vatRate: number;
  categoryCode: string;
}

export interface FacturXInvoice {
  invoiceNumber: string;
  typeCode: string;
  issueDate: string;
  seller: FacturXParty;
  buyer: FacturXParty;
  currencyCode: string;
  lines: FacturXLine[];
  taxBreakdown: FacturXTaxBreakdown[];
  lineTotalAmount: number;
  taxBasisTotalAmount: number;
  taxTotalAmount: number;
  grandTotalAmount: number;
  duePayableAmount: number;
  paymentTerms?: string;
  buyerReference?: string;
}

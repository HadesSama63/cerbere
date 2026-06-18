import type { InvoiceStatus, InvoiceType, TvaRate, DiscountType, Unite } from "./common";

export interface InvoiceItem {
  id: number;
  invoice_id: number;
  product_id: number | null;
  position: number;
  reference: string;
  designation: string;
  description: string;
  quantite: number;
  unite: Unite;
  prix_unitaire_ht: number;
  taux_tva: TvaRate;
  remise_type: DiscountType | null;
  remise_valeur: number;
  total_ht: number;
  total_tva: number;
  total_ttc: number;
}

export type InvoiceItemFormData = Omit<InvoiceItem, "id" | "invoice_id">;

export interface Invoice {
  id: number;
  numero: string;
  type_facture: InvoiceType;
  client_id: number;
  quote_id: number | null;
  avoir_de_facture_id: number | null;
  date_emission: string;
  date_prestation: string;
  date_echeance: string;
  statut: InvoiceStatus;
  total_ht: number;
  total_tva: number;
  total_ttc: number;
  montant_paye: number;
  notes: string;
  conditions_paiement: string;
  created_at: string;
  updated_at: string;
}

export interface InvoiceWithItems extends Invoice {
  items: InvoiceItem[];
  client_nom: string;
}

export type InvoiceFormData = Omit<
  Invoice,
  "id" | "numero" | "total_ht" | "total_tva" | "total_ttc" | "montant_paye" | "created_at" | "updated_at"
>;

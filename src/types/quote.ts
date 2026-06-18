import type { QuoteStatus, TvaRate, DiscountType, Unite } from "./common";

export interface QuoteItem {
  id: number;
  quote_id: number;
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

export type QuoteItemFormData = Omit<QuoteItem, "id" | "quote_id">;

export interface Quote {
  id: number;
  numero: string;
  client_id: number;
  date_emission: string;
  date_validite: string;
  statut: QuoteStatus;
  total_ht: number;
  total_tva: number;
  total_ttc: number;
  notes: string;
  conditions: string;
  converted_to_invoice_id: number | null;
  created_at: string;
  updated_at: string;
}

export interface QuoteWithItems extends Quote {
  items: QuoteItem[];
  client_nom: string;
}

export type QuoteFormData = Omit<
  Quote,
  "id" | "numero" | "total_ht" | "total_tva" | "total_ttc" | "converted_to_invoice_id" | "created_at" | "updated_at"
>;

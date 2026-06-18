import type { PaymentMethod } from "./common";

export interface Payment {
  id: number;
  invoice_id: number;
  date_paiement: string;
  montant: number;
  methode: PaymentMethod;
  reference: string;
  notes: string;
  created_at: string;
}

export type PaymentFormData = Omit<Payment, "id" | "created_at">;

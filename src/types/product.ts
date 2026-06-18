import type { ProductType, TvaRate, Unite } from "./common";

export interface Product {
  id: number;
  reference: string;
  nom: string;
  description: string;
  type_produit: ProductType;
  prix_unitaire_ht: number;
  taux_tva: TvaRate;
  unite: Unite;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type ProductFormData = Omit<Product, "id" | "created_at" | "updated_at" | "is_active">;

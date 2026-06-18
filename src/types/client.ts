import type { ClientType } from "./common";

export interface Client {
  id: number;
  type_client: ClientType;
  raison_sociale: string;
  siren: string;
  siret: string;
  tva_numero: string;
  prenom: string;
  nom: string;
  adresse_rue: string;
  adresse_code_postal: string;
  adresse_ville: string;
  telephone: string;
  email: string;
  notes: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type ClientFormData = Omit<Client, "id" | "created_at" | "updated_at" | "is_active">;

export interface ClientWithStats extends Client {
  total_quotes: number;
  total_invoices: number;
}

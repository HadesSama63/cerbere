import type { FormeJuridique } from "./common";

export interface Company {
  id: 1;
  prenom: string;
  nom: string;
  denomination: string;
  forme_juridique: FormeJuridique;
  siren: string;
  siret: string;
  adresse_rue: string;
  adresse_code_postal: string;
  adresse_ville: string;
  telephone: string;
  email: string;
  site_web: string;
  tva_numero: string;
  tva_applicable: boolean;
  iban: string;
  bic: string;
  banque_nom: string;
  logo_path: string;
  membre_association_agreee: boolean;
  conditions_escompte: string;
  taux_penalites_retard: number;
  delai_paiement_jours: number;
  created_at: string;
  updated_at: string;
}

export type CompanyFormData = Omit<Company, "id" | "created_at" | "updated_at">;

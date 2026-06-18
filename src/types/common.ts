export type QuoteStatus = "brouillon" | "envoye" | "accepte" | "refuse" | "expire";

export type InvoiceStatus =
  | "brouillon"
  | "envoyee"
  | "payee"
  | "partiellement_payee"
  | "en_retard"
  | "annulee";

export type InvoiceType = "facture" | "avoir";

export type ClientType = "particulier" | "professionnel";

export type ProductType = "produit" | "service";

export type PaymentMethod =
  | "virement"
  | "cheque"
  | "especes"
  | "carte_bancaire"
  | "prelevement"
  | "paypal"
  | "autre";

export type DiscountType = "pourcentage" | "montant";

export type DocumentType = "devis" | "facture" | "avoir";

export type TvaRate = 0 | 5.5 | 10 | 20;

export type FormeJuridique = "EI" | "EIRL" | "EURL" | "SASU" | "SARL" | "SAS" | "SA";

export type Unite =
  | "unité"
  | "heure"
  | "jour"
  | "forfait"
  | "m²"
  | "kg"
  | "lot"
  | "pièce"
  | "mètre linéaire";

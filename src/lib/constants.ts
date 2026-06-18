import type {
  TvaRate,
  Unite,
  FormeJuridique,
  QuoteStatus,
  InvoiceStatus,
  PaymentMethod,
  ClientType,
  ProductType,
} from "@/types";

export const TVA_RATES: { value: TvaRate; label: string }[] = [
  { value: 20, label: "20 %" },
  { value: 10, label: "10 %" },
  { value: 5.5, label: "5,5 %" },
  { value: 0, label: "0 % (Exonéré)" },
];

export const UNITES: { value: Unite; label: string }[] = [
  { value: "unité", label: "Unité" },
  { value: "heure", label: "Heure" },
  { value: "jour", label: "Jour" },
  { value: "forfait", label: "Forfait" },
  { value: "m²", label: "m²" },
  { value: "kg", label: "kg" },
  { value: "lot", label: "Lot" },
  { value: "pièce", label: "Pièce" },
  { value: "mètre linéaire", label: "Mètre linéaire" },
];

export const FORMES_JURIDIQUES: { value: FormeJuridique; label: string }[] = [
  { value: "EI", label: "Entreprise Individuelle (EI)" },
  { value: "EIRL", label: "EIRL" },
  { value: "EURL", label: "EURL" },
  { value: "SASU", label: "SASU" },
  { value: "SARL", label: "SARL" },
  { value: "SAS", label: "SAS" },
  { value: "SA", label: "SA" },
];

export const QUOTE_STATUS_CONFIG: Record<
  QuoteStatus,
  { label: string; color: string }
> = {
  brouillon: { label: "Brouillon", color: "text-zinc-400 bg-zinc-400/10" },
  envoye: { label: "Envoyé", color: "text-blue-400 bg-blue-400/10" },
  accepte: { label: "Accepté", color: "text-emerald-400 bg-emerald-400/10" },
  refuse: { label: "Refusé", color: "text-red-400 bg-red-400/10" },
  expire: { label: "Expiré", color: "text-amber-400 bg-amber-400/10" },
};

export const INVOICE_STATUS_CONFIG: Record<
  InvoiceStatus,
  { label: string; color: string }
> = {
  brouillon: { label: "Brouillon", color: "text-zinc-400 bg-zinc-400/10" },
  envoyee: { label: "Envoyée", color: "text-blue-400 bg-blue-400/10" },
  payee: { label: "Payée", color: "text-emerald-400 bg-emerald-400/10" },
  partiellement_payee: {
    label: "Partiellement payée",
    color: "text-amber-400 bg-amber-400/10",
  },
  en_retard: { label: "En retard", color: "text-red-400 bg-red-400/10" },
  annulee: { label: "Annulée", color: "text-zinc-500 bg-zinc-500/10" },
};

export const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: "virement", label: "Virement bancaire" },
  { value: "cheque", label: "Chèque" },
  { value: "especes", label: "Espèces" },
  { value: "carte_bancaire", label: "Carte bancaire" },
  { value: "prelevement", label: "Prélèvement" },
  { value: "paypal", label: "PayPal" },
  { value: "autre", label: "Autre" },
];

export const CLIENT_TYPES: { value: ClientType; label: string }[] = [
  { value: "particulier", label: "Particulier" },
  { value: "professionnel", label: "Professionnel" },
];

export const PRODUCT_TYPES: { value: ProductType; label: string }[] = [
  { value: "produit", label: "Produit" },
  { value: "service", label: "Service" },
];

export const DEFAULT_PAYMENT_DELAY_DAYS = 30;
export const DEFAULT_QUOTE_VALIDITY_DAYS = 30;
export const INDEMNITE_FORFAITAIRE_RECOUVREMENT = 40;
export const DEVISE = "EUR";
export const DEVISE_SYMBOL = "€";

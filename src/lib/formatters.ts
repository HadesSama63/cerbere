import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatNumber(value: number, decimals = 2): string {
  return new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return "";
  const date = typeof dateStr === "string" ? parseISO(dateStr) : dateStr;
  return format(date, "dd/MM/yyyy", { locale: fr });
}

export function formatDateLong(dateStr: string): string {
  if (!dateStr) return "";
  const date = parseISO(dateStr);
  return format(date, "d MMMM yyyy", { locale: fr });
}

export function formatSiren(siren: string): string {
  if (!siren) return "";
  const clean = siren.replace(/\s/g, "");
  return clean.replace(/(\d{3})(\d{3})(\d{3})/, "$1 $2 $3");
}

export function formatSiret(siret: string): string {
  if (!siret) return "";
  const clean = siret.replace(/\s/g, "");
  return clean.replace(/(\d{3})(\d{3})(\d{3})(\d{5})/, "$1 $2 $3 $4");
}

export function formatIban(iban: string): string {
  if (!iban) return "";
  const clean = iban.replace(/\s/g, "");
  return clean.replace(/(.{4})/g, "$1 ").trim();
}

export function formatPercentage(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value) + " %";
}

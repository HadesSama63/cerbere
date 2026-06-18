import type { TvaRate, DiscountType } from "@/types";

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export interface LineItemCalc {
  totalHt: number;
  totalTva: number;
  totalTtc: number;
}

export function calculateLineItem(
  quantite: number,
  prixUnitaireHt: number,
  tauxTva: TvaRate,
  remiseType: DiscountType | null,
  remiseValeur: number,
): LineItemCalc {
  let totalHt = round2(quantite * prixUnitaireHt);

  if (remiseType && remiseValeur > 0) {
    if (remiseType === "pourcentage") {
      totalHt = round2(totalHt * (1 - remiseValeur / 100));
    } else {
      totalHt = round2(totalHt - remiseValeur);
    }
  }

  if (totalHt < 0) totalHt = 0;

  const totalTva = round2(totalHt * (tauxTva / 100));
  const totalTtc = round2(totalHt + totalTva);

  return { totalHt, totalTva, totalTtc };
}

export interface TvaBreakdown {
  taux: TvaRate;
  baseHt: number;
  montantTva: number;
}

export interface DocumentTotals {
  totalHt: number;
  totalTva: number;
  totalTtc: number;
  tvaBreakdown: TvaBreakdown[];
}

export function calculateDocumentTotals(
  items: { total_ht: number; taux_tva: TvaRate; total_tva: number }[],
): DocumentTotals {
  const tvaMap = new Map<TvaRate, { baseHt: number; montantTva: number }>();

  let totalHt = 0;
  let totalTva = 0;

  for (const item of items) {
    totalHt = round2(totalHt + item.total_ht);
    totalTva = round2(totalTva + item.total_tva);

    const existing = tvaMap.get(item.taux_tva);
    if (existing) {
      existing.baseHt = round2(existing.baseHt + item.total_ht);
      existing.montantTva = round2(existing.montantTva + item.total_tva);
    } else {
      tvaMap.set(item.taux_tva, {
        baseHt: item.total_ht,
        montantTva: item.total_tva,
      });
    }
  }

  const tvaBreakdown: TvaBreakdown[] = Array.from(tvaMap.entries())
    .map(([taux, data]) => ({
      taux,
      baseHt: data.baseHt,
      montantTva: data.montantTva,
    }))
    .sort((a, b) => b.taux - a.taux);

  return {
    totalHt,
    totalTva,
    totalTtc: round2(totalHt + totalTva),
    tvaBreakdown,
  };
}

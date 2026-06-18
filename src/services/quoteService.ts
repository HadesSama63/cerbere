import { getDb } from "./database";
import { getNextNumber } from "./numberingService";
import { calculateDocumentTotals } from "@/lib/calculations";
import type { Quote, QuoteItem, QuoteWithItems, QuoteStatus, TvaRate } from "@/types";

function rowToQuote(row: Record<string, unknown>): Quote {
  return row as unknown as Quote;
}

export interface QuoteFilters {
  search?: string;
  statut?: QuoteStatus | "";
  client_id?: number;
}

export async function getQuotes(filters?: QuoteFilters): Promise<(Quote & { client_nom: string })[]> {
  const db = await getDb();
  const conditions: string[] = [];
  const params: unknown[] = [];
  let idx = 1;

  if (filters?.statut) {
    conditions.push(`q.statut = $${idx}`);
    params.push(filters.statut);
    idx++;
  }
  if (filters?.client_id) {
    conditions.push(`q.client_id = $${idx}`);
    params.push(filters.client_id);
    idx++;
  }
  if (filters?.search) {
    conditions.push(`(q.numero LIKE $${idx} OR c.raison_sociale LIKE $${idx} OR c.nom LIKE $${idx})`);
    params.push(`%${filters.search}%`);
    idx++;
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const rows = await db.select<Record<string, unknown>[]>(
    `SELECT q.*,
       CASE WHEN c.type_client = 'professionnel' THEN c.raison_sociale
            ELSE c.prenom || ' ' || c.nom END as client_nom
     FROM quotes q JOIN clients c ON q.client_id = c.id
     ${where} ORDER BY q.date_emission DESC`,
    params,
  );
  return rows.map((r) => ({ ...rowToQuote(r), client_nom: r.client_nom as string }));
}

export async function getQuote(id: number): Promise<QuoteWithItems | null> {
  const db = await getDb();
  const rows = await db.select<Record<string, unknown>[]>(
    `SELECT q.*,
       CASE WHEN c.type_client = 'professionnel' THEN c.raison_sociale
            ELSE c.prenom || ' ' || c.nom END as client_nom
     FROM quotes q JOIN clients c ON q.client_id = c.id
     WHERE q.id = $1`,
    [id],
  );
  if (rows.length === 0) return null;

  const items = await db.select<QuoteItem[]>(
    "SELECT * FROM quote_items WHERE quote_id = $1 ORDER BY position",
    [id],
  );

  return {
    ...rowToQuote(rows[0]),
    client_nom: rows[0].client_nom as string,
    items,
  };
}

export interface CreateQuoteData {
  client_id: number;
  date_emission: string;
  date_validite: string;
  notes: string;
  conditions: string;
  items: Omit<QuoteItem, "id" | "quote_id">[];
}

export async function createQuote(data: CreateQuoteData): Promise<number> {
  const db = await getDb();
  const numero = await getNextNumber("devis");

  const totals = calculateDocumentTotals(
    data.items.map((i) => ({
      total_ht: i.total_ht,
      taux_tva: i.taux_tva as TvaRate,
      total_tva: i.total_tva,
    })),
  );

  const result = await db.execute(
    `INSERT INTO quotes (numero, client_id, date_emission, date_validite, statut,
       total_ht, total_tva, total_ttc, notes, conditions)
     VALUES ($1, $2, $3, $4, 'brouillon', $5, $6, $7, $8, $9)`,
    [
      numero, data.client_id, data.date_emission, data.date_validite,
      totals.totalHt, totals.totalTva, totals.totalTtc,
      data.notes, data.conditions,
    ],
  );
  const quoteId = result.lastInsertId ?? 0;

  for (let i = 0; i < data.items.length; i++) {
    const item = data.items[i];
    await db.execute(
      `INSERT INTO quote_items (quote_id, product_id, position, reference, designation,
         description, quantite, unite, prix_unitaire_ht, taux_tva,
         remise_type, remise_valeur, total_ht, total_tva, total_ttc)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
      [
        quoteId, item.product_id, i, item.reference, item.designation,
        item.description, item.quantite, item.unite, item.prix_unitaire_ht, item.taux_tva,
        item.remise_type, item.remise_valeur, item.total_ht, item.total_tva, item.total_ttc,
      ],
    );
  }

  return quoteId;
}

export async function updateQuote(id: number, data: CreateQuoteData): Promise<void> {
  const db = await getDb();

  const totals = calculateDocumentTotals(
    data.items.map((i) => ({
      total_ht: i.total_ht,
      taux_tva: i.taux_tva as TvaRate,
      total_tva: i.total_tva,
    })),
  );

  await db.execute(
    `UPDATE quotes SET client_id = $1, date_emission = $2, date_validite = $3,
       total_ht = $4, total_tva = $5, total_ttc = $6, notes = $7, conditions = $8,
       updated_at = datetime('now')
     WHERE id = $9`,
    [
      data.client_id, data.date_emission, data.date_validite,
      totals.totalHt, totals.totalTva, totals.totalTtc,
      data.notes, data.conditions, id,
    ],
  );

  await db.execute("DELETE FROM quote_items WHERE quote_id = $1", [id]);

  for (let i = 0; i < data.items.length; i++) {
    const item = data.items[i];
    await db.execute(
      `INSERT INTO quote_items (quote_id, product_id, position, reference, designation,
         description, quantite, unite, prix_unitaire_ht, taux_tva,
         remise_type, remise_valeur, total_ht, total_tva, total_ttc)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
      [
        id, item.product_id, i, item.reference, item.designation,
        item.description, item.quantite, item.unite, item.prix_unitaire_ht, item.taux_tva,
        item.remise_type, item.remise_valeur, item.total_ht, item.total_tva, item.total_ttc,
      ],
    );
  }
}

export async function updateQuoteStatus(id: number, statut: QuoteStatus): Promise<void> {
  const db = await getDb();
  await db.execute(
    "UPDATE quotes SET statut = $1, updated_at = datetime('now') WHERE id = $2",
    [statut, id],
  );
}

export async function deleteQuote(id: number): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM quotes WHERE id = $1 AND statut = 'brouillon'", [id]);
}

export async function duplicateQuote(id: number): Promise<number> {
  const quote = await getQuote(id);
  if (!quote) throw new Error("Devis introuvable");

  return createQuote({
    client_id: quote.client_id,
    date_emission: new Date().toISOString().split("T")[0],
    date_validite: new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
    notes: quote.notes,
    conditions: quote.conditions,
    items: quote.items.map(({ id: _id, quote_id: _qid, ...rest }) => rest),
  });
}

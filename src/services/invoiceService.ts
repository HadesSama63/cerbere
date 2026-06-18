import { getDb } from "./database";
import { getNextNumber } from "./numberingService";
import { calculateDocumentTotals } from "@/lib/calculations";
import { getQuote } from "./quoteService";
import type {
  Invoice,
  InvoiceItem,
  InvoiceWithItems,
  InvoiceStatus,
  InvoiceType,
  TvaRate,
} from "@/types";

function rowToInvoice(row: Record<string, unknown>): Invoice {
  return row as unknown as Invoice;
}

export interface InvoiceFilters {
  search?: string;
  statut?: InvoiceStatus | "";
  type_facture?: InvoiceType | "";
  client_id?: number;
}

export async function getInvoices(
  filters?: InvoiceFilters,
): Promise<(Invoice & { client_nom: string })[]> {
  const db = await getDb();
  const conditions: string[] = [];
  const params: unknown[] = [];
  let idx = 1;

  if (filters?.statut) {
    conditions.push(`i.statut = $${idx}`);
    params.push(filters.statut);
    idx++;
  }
  if (filters?.type_facture) {
    conditions.push(`i.type_facture = $${idx}`);
    params.push(filters.type_facture);
    idx++;
  }
  if (filters?.client_id) {
    conditions.push(`i.client_id = $${idx}`);
    params.push(filters.client_id);
    idx++;
  }
  if (filters?.search) {
    conditions.push(
      `(i.numero LIKE $${idx} OR c.raison_sociale LIKE $${idx} OR c.nom LIKE $${idx})`,
    );
    params.push(`%${filters.search}%`);
    idx++;
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const rows = await db.select<Record<string, unknown>[]>(
    `SELECT i.*,
       CASE WHEN c.type_client = 'professionnel' THEN c.raison_sociale
            ELSE c.prenom || ' ' || c.nom END as client_nom
     FROM invoices i JOIN clients c ON i.client_id = c.id
     ${where} ORDER BY i.date_emission DESC`,
    params,
  );
  return rows.map((r) => ({ ...rowToInvoice(r), client_nom: r.client_nom as string }));
}

export async function getInvoice(id: number): Promise<InvoiceWithItems | null> {
  const db = await getDb();
  const rows = await db.select<Record<string, unknown>[]>(
    `SELECT i.*,
       CASE WHEN c.type_client = 'professionnel' THEN c.raison_sociale
            ELSE c.prenom || ' ' || c.nom END as client_nom
     FROM invoices i JOIN clients c ON i.client_id = c.id
     WHERE i.id = $1`,
    [id],
  );
  if (rows.length === 0) return null;

  const items = await db.select<InvoiceItem[]>(
    "SELECT * FROM invoice_items WHERE invoice_id = $1 ORDER BY position",
    [id],
  );

  return {
    ...rowToInvoice(rows[0]),
    client_nom: rows[0].client_nom as string,
    items,
  };
}

export interface CreateInvoiceData {
  type_facture: InvoiceType;
  client_id: number;
  quote_id: number | null;
  avoir_de_facture_id: number | null;
  date_emission: string;
  date_prestation: string;
  date_echeance: string;
  notes: string;
  conditions_paiement: string;
  items: Omit<InvoiceItem, "id" | "invoice_id">[];
}

export async function createInvoice(data: CreateInvoiceData): Promise<number> {
  const db = await getDb();
  const docType = data.type_facture === "avoir" ? "avoir" : "facture";
  const numero = await getNextNumber(docType);

  const totals = calculateDocumentTotals(
    data.items.map((i) => ({
      total_ht: i.total_ht,
      taux_tva: i.taux_tva as TvaRate,
      total_tva: i.total_tva,
    })),
  );

  const result = await db.execute(
    `INSERT INTO invoices (numero, type_facture, client_id, quote_id, avoir_de_facture_id,
       date_emission, date_prestation, date_echeance, statut,
       total_ht, total_tva, total_ttc, notes, conditions_paiement)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'brouillon', $9, $10, $11, $12, $13)`,
    [
      numero, data.type_facture, data.client_id, data.quote_id,
      data.avoir_de_facture_id,
      data.date_emission, data.date_prestation, data.date_echeance,
      totals.totalHt, totals.totalTva, totals.totalTtc,
      data.notes, data.conditions_paiement,
    ],
  );
  const invoiceId = result.lastInsertId ?? 0;

  for (let i = 0; i < data.items.length; i++) {
    const item = data.items[i];
    await db.execute(
      `INSERT INTO invoice_items (invoice_id, product_id, position, reference, designation,
         description, quantite, unite, prix_unitaire_ht, taux_tva,
         remise_type, remise_valeur, total_ht, total_tva, total_ttc)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
      [
        invoiceId, item.product_id, i, item.reference, item.designation,
        item.description, item.quantite, item.unite, item.prix_unitaire_ht,
        item.taux_tva, item.remise_type, item.remise_valeur,
        item.total_ht, item.total_tva, item.total_ttc,
      ],
    );
  }

  if (data.quote_id) {
    await db.execute(
      "UPDATE quotes SET converted_to_invoice_id = $1, statut = 'accepte', updated_at = datetime('now') WHERE id = $2",
      [invoiceId, data.quote_id],
    );
  }

  return invoiceId;
}

export async function updateInvoice(
  id: number,
  data: CreateInvoiceData,
): Promise<void> {
  const db = await getDb();

  const totals = calculateDocumentTotals(
    data.items.map((i) => ({
      total_ht: i.total_ht,
      taux_tva: i.taux_tva as TvaRate,
      total_tva: i.total_tva,
    })),
  );

  await db.execute(
    `UPDATE invoices SET client_id = $1, date_emission = $2, date_prestation = $3,
       date_echeance = $4, total_ht = $5, total_tva = $6, total_ttc = $7,
       notes = $8, conditions_paiement = $9, updated_at = datetime('now')
     WHERE id = $10 AND statut = 'brouillon'`,
    [
      data.client_id, data.date_emission, data.date_prestation,
      data.date_echeance, totals.totalHt, totals.totalTva, totals.totalTtc,
      data.notes, data.conditions_paiement, id,
    ],
  );

  await db.execute("DELETE FROM invoice_items WHERE invoice_id = $1", [id]);

  for (let i = 0; i < data.items.length; i++) {
    const item = data.items[i];
    await db.execute(
      `INSERT INTO invoice_items (invoice_id, product_id, position, reference, designation,
         description, quantite, unite, prix_unitaire_ht, taux_tva,
         remise_type, remise_valeur, total_ht, total_tva, total_ttc)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
      [
        id, item.product_id, i, item.reference, item.designation,
        item.description, item.quantite, item.unite, item.prix_unitaire_ht,
        item.taux_tva, item.remise_type, item.remise_valeur,
        item.total_ht, item.total_tva, item.total_ttc,
      ],
    );
  }
}

export async function sendInvoice(id: number): Promise<void> {
  const db = await getDb();
  await db.execute(
    "UPDATE invoices SET statut = 'envoyee', updated_at = datetime('now') WHERE id = $1 AND statut = 'brouillon'",
    [id],
  );
}

export async function cancelInvoice(id: number): Promise<void> {
  const db = await getDb();
  await db.execute(
    "UPDATE invoices SET statut = 'annulee', updated_at = datetime('now') WHERE id = $1",
    [id],
  );
}

export async function createInvoiceFromQuote(quoteId: number): Promise<number> {
  const quote = await getQuote(quoteId);
  if (!quote) throw new Error("Devis introuvable");

  return createInvoice({
    type_facture: "facture",
    client_id: quote.client_id,
    quote_id: quoteId,
    avoir_de_facture_id: null,
    date_emission: new Date().toISOString().split("T")[0],
    date_prestation: "",
    date_echeance: new Date(Date.now() + 30 * 86400000)
      .toISOString()
      .split("T")[0],
    notes: quote.notes,
    conditions_paiement: "",
    items: quote.items.map(({ id: _id, quote_id: _qid, ...rest }) => ({
      ...rest,
      invoice_id: 0,
    })),
  });
}

export async function recalcInvoicePaymentStatus(id: number): Promise<void> {
  const db = await getDb();
  const rows = await db.select<{ total: number }[]>(
    "SELECT COALESCE(SUM(montant), 0) as total FROM payments WHERE invoice_id = $1",
    [id],
  );
  const totalPaid = rows[0]?.total ?? 0;

  const invoiceRows = await db.select<{ total_ttc: number; statut: string }[]>(
    "SELECT total_ttc, statut FROM invoices WHERE id = $1",
    [id],
  );
  if (invoiceRows.length === 0) return;

  const { total_ttc, statut } = invoiceRows[0];
  if (statut === "brouillon" || statut === "annulee") return;

  let newStatut: InvoiceStatus;
  if (totalPaid >= total_ttc) {
    newStatut = "payee";
  } else if (totalPaid > 0) {
    newStatut = "partiellement_payee";
  } else {
    newStatut = "envoyee";
  }

  await db.execute(
    "UPDATE invoices SET montant_paye = $1, statut = $2, updated_at = datetime('now') WHERE id = $3",
    [totalPaid, newStatut, id],
  );
}

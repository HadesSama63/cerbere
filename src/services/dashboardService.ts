import { getDb } from "./database";

export interface DashboardStats {
  caMonth: number;
  unpaidTotal: number;
  unpaidCount: number;
  pendingQuotes: number;
  overdueCount: number;
  activeClients: number;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const db = await getDb();
  const now = new Date();
  const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  const today = now.toISOString().split("T")[0];

  const [caRows] = await Promise.all([
    db.select<{ total: number }[]>(
      `SELECT COALESCE(SUM(total_ttc), 0) as total FROM invoices
       WHERE statut = 'payee' AND date_emission >= $1`,
      [monthStart],
    ),
  ]);

  const unpaidRows = await db.select<{ total: number; cnt: number }[]>(
    `SELECT COALESCE(SUM(total_ttc - montant_paye), 0) as total, COUNT(*) as cnt
     FROM invoices WHERE statut IN ('envoyee', 'partiellement_payee', 'en_retard')`,
  );

  const pendingRows = await db.select<{ cnt: number }[]>(
    "SELECT COUNT(*) as cnt FROM quotes WHERE statut = 'envoye'",
  );

  const overdueRows = await db.select<{ cnt: number }[]>(
    `SELECT COUNT(*) as cnt FROM invoices
     WHERE statut IN ('envoyee', 'partiellement_payee') AND date_echeance < $1`,
    [today],
  );

  const clientRows = await db.select<{ cnt: number }[]>(
    "SELECT COUNT(*) as cnt FROM clients WHERE is_active = 1",
  );

  return {
    caMonth: caRows[0]?.total ?? 0,
    unpaidTotal: unpaidRows[0]?.total ?? 0,
    unpaidCount: unpaidRows[0]?.cnt ?? 0,
    pendingQuotes: pendingRows[0]?.cnt ?? 0,
    overdueCount: overdueRows[0]?.cnt ?? 0,
    activeClients: clientRows[0]?.cnt ?? 0,
  };
}

export interface RecentDocument {
  id: number;
  type: "devis" | "facture";
  numero: string;
  client_nom: string;
  total_ttc: number;
  statut: string;
  date: string;
}

export async function getRecentDocuments(limit = 10): Promise<RecentDocument[]> {
  const db = await getDb();
  const rows = await db.select<RecentDocument[]>(
    `SELECT id, 'devis' as type, numero,
       (SELECT CASE WHEN c.type_client='professionnel' THEN c.raison_sociale ELSE c.prenom||' '||c.nom END
        FROM clients c WHERE c.id = q.client_id) as client_nom,
       total_ttc, statut, date_emission as date
     FROM quotes q
     UNION ALL
     SELECT id, 'facture' as type, numero,
       (SELECT CASE WHEN c.type_client='professionnel' THEN c.raison_sociale ELSE c.prenom||' '||c.nom END
        FROM clients c WHERE c.id = i.client_id) as client_nom,
       total_ttc, statut, date_emission as date
     FROM invoices i
     ORDER BY date DESC LIMIT $1`,
    [limit],
  );
  return rows;
}

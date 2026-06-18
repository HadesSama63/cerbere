import { getDb } from "./database";

export async function runMaintenanceTasks(): Promise<void> {
  const db = await getDb();
  const today = new Date().toISOString().split("T")[0];

  await db.execute(
    `UPDATE quotes SET statut = 'expire', updated_at = datetime('now')
     WHERE statut = 'envoye' AND date_validite < $1`,
    [today],
  );

  await db.execute(
    `UPDATE invoices SET statut = 'en_retard', updated_at = datetime('now')
     WHERE statut IN ('envoyee', 'partiellement_payee') AND date_echeance < $1`,
    [today],
  );
}

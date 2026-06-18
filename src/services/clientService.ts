import { getDb } from "./database";
import type { Client, ClientFormData } from "@/types";

function rowToClient(row: Record<string, unknown>): Client {
  return {
    ...row,
    is_active: Boolean(row.is_active),
  } as Client;
}

export interface ClientFilters {
  search?: string;
  type_client?: "particulier" | "professionnel" | "";
  is_active?: boolean;
}

export async function getClients(filters?: ClientFilters): Promise<Client[]> {
  const db = await getDb();
  const conditions: string[] = [];
  const params: unknown[] = [];
  let paramIndex = 1;

  if (filters?.type_client) {
    conditions.push(`type_client = $${paramIndex}`);
    params.push(filters.type_client);
    paramIndex++;
  }

  if (filters?.is_active !== undefined) {
    conditions.push(`is_active = $${paramIndex}`);
    params.push(filters.is_active ? 1 : 0);
    paramIndex++;
  }

  if (filters?.search) {
    conditions.push(
      `(nom LIKE $${paramIndex} OR prenom LIKE $${paramIndex} OR raison_sociale LIKE $${paramIndex} OR email LIKE $${paramIndex})`,
    );
    params.push(`%${filters.search}%`);
    paramIndex++;
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const rows = await db.select<Record<string, unknown>[]>(
    `SELECT * FROM clients ${where} ORDER BY updated_at DESC`,
    params,
  );
  return rows.map(rowToClient);
}

export async function getClient(id: number): Promise<Client | null> {
  const db = await getDb();
  const rows = await db.select<Record<string, unknown>[]>(
    "SELECT * FROM clients WHERE id = $1",
    [id],
  );
  return rows.length > 0 ? rowToClient(rows[0]) : null;
}

export async function createClient(data: ClientFormData): Promise<number> {
  const db = await getDb();
  const result = await db.execute(
    `INSERT INTO clients (
      type_client, raison_sociale, siren, siret, tva_numero,
      prenom, nom, adresse_rue, adresse_code_postal, adresse_ville,
      telephone, email, notes
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
    [
      data.type_client,
      data.raison_sociale,
      data.siren,
      data.siret,
      data.tva_numero,
      data.prenom,
      data.nom,
      data.adresse_rue,
      data.adresse_code_postal,
      data.adresse_ville,
      data.telephone,
      data.email,
      data.notes,
    ],
  );
  return result.lastInsertId ?? 0;
}

export async function updateClient(
  id: number,
  data: ClientFormData,
): Promise<void> {
  const db = await getDb();
  await db.execute(
    `UPDATE clients SET
      type_client = $1, raison_sociale = $2, siren = $3, siret = $4, tva_numero = $5,
      prenom = $6, nom = $7, adresse_rue = $8, adresse_code_postal = $9, adresse_ville = $10,
      telephone = $11, email = $12, notes = $13, updated_at = datetime('now')
    WHERE id = $14`,
    [
      data.type_client,
      data.raison_sociale,
      data.siren,
      data.siret,
      data.tva_numero,
      data.prenom,
      data.nom,
      data.adresse_rue,
      data.adresse_code_postal,
      data.adresse_ville,
      data.telephone,
      data.email,
      data.notes,
      id,
    ],
  );
}

export async function deleteClient(id: number): Promise<void> {
  const db = await getDb();
  const linked = await db.select<{ count: number }[]>(
    `SELECT COUNT(*) as count FROM quotes WHERE client_id = $1
     UNION ALL
     SELECT COUNT(*) as count FROM invoices WHERE client_id = $1`,
    [id],
  );
  const totalLinked = linked.reduce((sum, r) => sum + r.count, 0);
  if (totalLinked > 0) {
    await db.execute(
      "UPDATE clients SET is_active = 0, updated_at = datetime('now') WHERE id = $1",
      [id],
    );
  } else {
    await db.execute("DELETE FROM clients WHERE id = $1", [id]);
  }
}

export function getClientDisplayName(client: Client): string {
  if (client.type_client === "professionnel" && client.raison_sociale) {
    return client.raison_sociale;
  }
  return `${client.prenom} ${client.nom}`.trim();
}

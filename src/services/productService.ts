import { getDb } from "./database";
import type { Product, ProductFormData, TvaRate } from "@/types";

function rowToProduct(row: Record<string, unknown>): Product {
  return {
    ...row,
    taux_tva: row.taux_tva as TvaRate,
    is_active: Boolean(row.is_active),
  } as Product;
}

export interface ProductFilters {
  search?: string;
  type_produit?: "produit" | "service" | "";
  is_active?: boolean;
}

export async function getProducts(
  filters?: ProductFilters,
): Promise<Product[]> {
  const db = await getDb();
  const conditions: string[] = [];
  const params: unknown[] = [];
  let paramIndex = 1;

  if (filters?.type_produit) {
    conditions.push(`type_produit = $${paramIndex}`);
    params.push(filters.type_produit);
    paramIndex++;
  }

  if (filters?.is_active !== undefined) {
    conditions.push(`is_active = $${paramIndex}`);
    params.push(filters.is_active ? 1 : 0);
    paramIndex++;
  }

  if (filters?.search) {
    conditions.push(
      `(nom LIKE $${paramIndex} OR reference LIKE $${paramIndex} OR description LIKE $${paramIndex})`,
    );
    params.push(`%${filters.search}%`);
    paramIndex++;
  }

  const where =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const rows = await db.select<Record<string, unknown>[]>(
    `SELECT * FROM products ${where} ORDER BY updated_at DESC`,
    params,
  );
  return rows.map(rowToProduct);
}

export async function getProduct(id: number): Promise<Product | null> {
  const db = await getDb();
  const rows = await db.select<Record<string, unknown>[]>(
    "SELECT * FROM products WHERE id = $1",
    [id],
  );
  return rows.length > 0 ? rowToProduct(rows[0]) : null;
}

async function generateReference(type: "produit" | "service"): Promise<string> {
  const db = await getDb();
  const prefix = type === "produit" ? "PRD" : "SRV";
  const rows = await db.select<{ count: number }[]>(
    "SELECT COUNT(*) as count FROM products WHERE reference LIKE $1",
    [`${prefix}-%`],
  );
  const num = (rows[0]?.count ?? 0) + 1;
  return `${prefix}-${String(num).padStart(3, "0")}`;
}

export async function createProduct(data: ProductFormData): Promise<number> {
  const db = await getDb();
  const reference = data.reference || (await generateReference(data.type_produit));
  const result = await db.execute(
    `INSERT INTO products (
      reference, nom, description, type_produit,
      prix_unitaire_ht, taux_tva, unite
    ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      reference,
      data.nom,
      data.description,
      data.type_produit,
      data.prix_unitaire_ht,
      data.taux_tva,
      data.unite,
    ],
  );
  return result.lastInsertId ?? 0;
}

export async function updateProduct(
  id: number,
  data: ProductFormData,
): Promise<void> {
  const db = await getDb();
  await db.execute(
    `UPDATE products SET
      reference = $1, nom = $2, description = $3, type_produit = $4,
      prix_unitaire_ht = $5, taux_tva = $6, unite = $7,
      updated_at = datetime('now')
    WHERE id = $8`,
    [
      data.reference,
      data.nom,
      data.description,
      data.type_produit,
      data.prix_unitaire_ht,
      data.taux_tva,
      data.unite,
      id,
    ],
  );
}

export async function toggleProductActive(id: number): Promise<void> {
  const db = await getDb();
  await db.execute(
    `UPDATE products SET is_active = CASE WHEN is_active = 1 THEN 0 ELSE 1 END,
     updated_at = datetime('now') WHERE id = $1`,
    [id],
  );
}

export async function deleteProduct(id: number): Promise<void> {
  const db = await getDb();
  const linked = await db.select<{ count: number }[]>(
    `SELECT COUNT(*) as count FROM quote_items WHERE product_id = $1
     UNION ALL
     SELECT COUNT(*) as count FROM invoice_items WHERE product_id = $1`,
    [id],
  );
  const totalLinked = linked.reduce((sum, r) => sum + r.count, 0);
  if (totalLinked > 0) {
    await toggleProductActive(id);
  } else {
    await db.execute("DELETE FROM products WHERE id = $1", [id]);
  }
}

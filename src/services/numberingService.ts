import { getDb } from "./database";
import type { DocumentType } from "@/types";

const PREFIXES: Record<DocumentType, string> = {
  devis: "D",
  facture: "F",
  avoir: "A",
};

export async function getNextNumber(
  type: DocumentType,
  year?: number,
): Promise<string> {
  const db = await getDb();
  const annee = year ?? new Date().getFullYear();
  const prefix = PREFIXES[type];

  await db.execute(
    `INSERT INTO number_sequences (type_doc, annee, dernier_numero)
     VALUES ($1, $2, 0)
     ON CONFLICT(type_doc, annee) DO NOTHING`,
    [type, annee],
  );

  await db.execute(
    `UPDATE number_sequences SET dernier_numero = dernier_numero + 1
     WHERE type_doc = $1 AND annee = $2`,
    [type, annee],
  );

  const rows = await db.select<{ dernier_numero: number }[]>(
    `SELECT dernier_numero FROM number_sequences
     WHERE type_doc = $1 AND annee = $2`,
    [type, annee],
  );

  const num = rows[0].dernier_numero;
  return `${prefix}-${annee}-${String(num).padStart(3, "0")}`;
}

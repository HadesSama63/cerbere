import { getDb } from "./database";
import type { Company, CompanyFormData } from "@/types";

function rowToCompany(row: Record<string, unknown>): Company {
  return {
    ...row,
    tva_applicable: Boolean(row.tva_applicable),
    membre_association_agreee: Boolean(row.membre_association_agreee),
  } as Company;
}

export async function getCompany(): Promise<Company | null> {
  const db = await getDb();
  const rows = await db.select<Record<string, unknown>[]>(
    "SELECT * FROM company WHERE id = 1",
  );
  return rows.length > 0 ? rowToCompany(rows[0]) : null;
}

export async function saveCompany(data: CompanyFormData): Promise<void> {
  const db = await getDb();
  await db.execute(
    `INSERT OR REPLACE INTO company (
      id, prenom, nom, denomination, forme_juridique, siren, siret,
      adresse_rue, adresse_code_postal, adresse_ville,
      telephone, email, site_web,
      tva_numero, tva_applicable,
      iban, bic, banque_nom,
      logo_path, membre_association_agreee,
      conditions_escompte, taux_penalites_retard, delai_paiement_jours,
      created_at, updated_at
    ) VALUES (
      1, $1, $2, $3, $4, $5, $6,
      $7, $8, $9,
      $10, $11, $12,
      $13, $14,
      $15, $16, $17,
      $18, $19,
      $20, $21, $22,
      datetime('now'), datetime('now')
    )`,
    [
      data.prenom, data.nom, data.denomination, data.forme_juridique,
      data.siren, data.siret,
      data.adresse_rue, data.adresse_code_postal, data.adresse_ville,
      data.telephone, data.email, data.site_web,
      data.tva_numero, data.tva_applicable ? 1 : 0,
      data.iban, data.bic, data.banque_nom,
      data.logo_path, data.membre_association_agreee ? 1 : 0,
      data.conditions_escompte, data.taux_penalites_retard,
      data.delai_paiement_jours,
    ],
  );
}

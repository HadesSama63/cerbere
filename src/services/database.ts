import Database from "@tauri-apps/plugin-sql";

let db: Database | null = null;

export async function getDb(): Promise<Database> {
  if (!db) {
    db = await Database.load("sqlite:cerbere.db");
    await initializeSchema(db);
  }
  return db;
}

async function initializeSchema(database: Database): Promise<void> {
  await database.execute("PRAGMA journal_mode=WAL");
  await database.execute("PRAGMA foreign_keys=ON");

  await database.execute(`
    CREATE TABLE IF NOT EXISTS company (
      id                       INTEGER PRIMARY KEY CHECK (id = 1),
      prenom                   TEXT NOT NULL,
      nom                      TEXT NOT NULL,
      denomination             TEXT NOT NULL,
      forme_juridique          TEXT NOT NULL DEFAULT 'EI',
      siren                    TEXT NOT NULL CHECK (length(siren) = 9),
      siret                    TEXT NOT NULL CHECK (length(siret) = 14),
      adresse_rue              TEXT NOT NULL,
      adresse_code_postal      TEXT NOT NULL,
      adresse_ville            TEXT NOT NULL,
      telephone                TEXT NOT NULL DEFAULT '',
      email                    TEXT NOT NULL DEFAULT '',
      site_web                 TEXT NOT NULL DEFAULT '',
      tva_numero               TEXT NOT NULL DEFAULT '',
      tva_applicable           INTEGER NOT NULL DEFAULT 0,
      iban                     TEXT NOT NULL DEFAULT '',
      bic                      TEXT NOT NULL DEFAULT '',
      banque_nom               TEXT NOT NULL DEFAULT '',
      logo_path                TEXT NOT NULL DEFAULT '',
      membre_association_agreee INTEGER NOT NULL DEFAULT 0,
      conditions_escompte      TEXT NOT NULL DEFAULT 'Pas d''escompte pour paiement anticipé',
      taux_penalites_retard    REAL NOT NULL DEFAULT 0.0,
      delai_paiement_jours     INTEGER NOT NULL DEFAULT 30,
      created_at               TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at               TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  await database.execute(`
    CREATE TABLE IF NOT EXISTS clients (
      id                  INTEGER PRIMARY KEY AUTOINCREMENT,
      type_client         TEXT NOT NULL CHECK (type_client IN ('particulier', 'professionnel')),
      raison_sociale      TEXT NOT NULL DEFAULT '',
      siren               TEXT NOT NULL DEFAULT '',
      siret               TEXT NOT NULL DEFAULT '',
      tva_numero          TEXT NOT NULL DEFAULT '',
      prenom              TEXT NOT NULL DEFAULT '',
      nom                 TEXT NOT NULL DEFAULT '',
      adresse_rue         TEXT NOT NULL DEFAULT '',
      adresse_code_postal TEXT NOT NULL DEFAULT '',
      adresse_ville       TEXT NOT NULL DEFAULT '',
      telephone           TEXT NOT NULL DEFAULT '',
      email               TEXT NOT NULL DEFAULT '',
      notes               TEXT NOT NULL DEFAULT '',
      is_active           INTEGER NOT NULL DEFAULT 1,
      created_at          TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at          TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  await database.execute(`
    CREATE TABLE IF NOT EXISTS products (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      reference        TEXT NOT NULL UNIQUE,
      nom              TEXT NOT NULL,
      description      TEXT NOT NULL DEFAULT '',
      type_produit     TEXT NOT NULL CHECK (type_produit IN ('produit', 'service')),
      prix_unitaire_ht REAL NOT NULL CHECK (prix_unitaire_ht >= 0),
      taux_tva         REAL NOT NULL DEFAULT 20.0,
      unite            TEXT NOT NULL DEFAULT 'unité',
      is_active        INTEGER NOT NULL DEFAULT 1,
      created_at       TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at       TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  await database.execute(`
    CREATE TABLE IF NOT EXISTS number_sequences (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      type_doc       TEXT NOT NULL CHECK (type_doc IN ('devis', 'facture', 'avoir')),
      annee          INTEGER NOT NULL,
      dernier_numero INTEGER NOT NULL DEFAULT 0,
      UNIQUE(type_doc, annee)
    )
  `);

  await database.execute(`
    CREATE TABLE IF NOT EXISTS quotes (
      id                       INTEGER PRIMARY KEY AUTOINCREMENT,
      numero                   TEXT NOT NULL UNIQUE,
      client_id                INTEGER NOT NULL,
      date_emission            TEXT NOT NULL,
      date_validite            TEXT NOT NULL,
      statut                   TEXT NOT NULL DEFAULT 'brouillon'
                               CHECK (statut IN ('brouillon', 'envoye', 'accepte', 'refuse', 'expire')),
      total_ht                 REAL NOT NULL DEFAULT 0,
      total_tva                REAL NOT NULL DEFAULT 0,
      total_ttc                REAL NOT NULL DEFAULT 0,
      notes                    TEXT NOT NULL DEFAULT '',
      conditions               TEXT NOT NULL DEFAULT '',
      converted_to_invoice_id  INTEGER,
      created_at               TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at               TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (client_id) REFERENCES clients(id),
      FOREIGN KEY (converted_to_invoice_id) REFERENCES invoices(id)
    )
  `);

  await database.execute(`
    CREATE TABLE IF NOT EXISTS quote_items (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      quote_id         INTEGER NOT NULL,
      product_id       INTEGER,
      position         INTEGER NOT NULL DEFAULT 0,
      reference        TEXT NOT NULL DEFAULT '',
      designation      TEXT NOT NULL,
      description      TEXT NOT NULL DEFAULT '',
      quantite         REAL NOT NULL DEFAULT 1,
      unite            TEXT NOT NULL DEFAULT 'unité',
      prix_unitaire_ht REAL NOT NULL,
      taux_tva         REAL NOT NULL DEFAULT 20.0,
      remise_type      TEXT CHECK (remise_type IN ('pourcentage', 'montant')),
      remise_valeur    REAL NOT NULL DEFAULT 0,
      total_ht         REAL NOT NULL DEFAULT 0,
      total_tva        REAL NOT NULL DEFAULT 0,
      total_ttc        REAL NOT NULL DEFAULT 0,
      FOREIGN KEY (quote_id) REFERENCES quotes(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id)
    )
  `);

  await database.execute(`
    CREATE TABLE IF NOT EXISTS invoices (
      id                   INTEGER PRIMARY KEY AUTOINCREMENT,
      numero               TEXT NOT NULL UNIQUE,
      type_facture         TEXT NOT NULL DEFAULT 'facture'
                           CHECK (type_facture IN ('facture', 'avoir')),
      client_id            INTEGER NOT NULL,
      quote_id             INTEGER,
      avoir_de_facture_id  INTEGER,
      date_emission        TEXT NOT NULL,
      date_prestation      TEXT NOT NULL DEFAULT '',
      date_echeance        TEXT NOT NULL,
      statut               TEXT NOT NULL DEFAULT 'brouillon'
                           CHECK (statut IN ('brouillon', 'envoyee', 'payee',
                                  'partiellement_payee', 'en_retard', 'annulee')),
      total_ht             REAL NOT NULL DEFAULT 0,
      total_tva            REAL NOT NULL DEFAULT 0,
      total_ttc            REAL NOT NULL DEFAULT 0,
      montant_paye         REAL NOT NULL DEFAULT 0,
      notes                TEXT NOT NULL DEFAULT '',
      conditions_paiement  TEXT NOT NULL DEFAULT '',
      created_at           TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at           TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (client_id) REFERENCES clients(id),
      FOREIGN KEY (quote_id) REFERENCES quotes(id),
      FOREIGN KEY (avoir_de_facture_id) REFERENCES invoices(id)
    )
  `);

  await database.execute(`
    CREATE TABLE IF NOT EXISTS invoice_items (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      invoice_id       INTEGER NOT NULL,
      product_id       INTEGER,
      position         INTEGER NOT NULL DEFAULT 0,
      reference        TEXT NOT NULL DEFAULT '',
      designation      TEXT NOT NULL,
      description      TEXT NOT NULL DEFAULT '',
      quantite         REAL NOT NULL DEFAULT 1,
      unite            TEXT NOT NULL DEFAULT 'unité',
      prix_unitaire_ht REAL NOT NULL,
      taux_tva         REAL NOT NULL DEFAULT 20.0,
      remise_type      TEXT CHECK (remise_type IN ('pourcentage', 'montant')),
      remise_valeur    REAL NOT NULL DEFAULT 0,
      total_ht         REAL NOT NULL DEFAULT 0,
      total_tva        REAL NOT NULL DEFAULT 0,
      total_ttc        REAL NOT NULL DEFAULT 0,
      FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id)
    )
  `);

  await database.execute(`
    CREATE TABLE IF NOT EXISTS payments (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      invoice_id    INTEGER NOT NULL,
      date_paiement TEXT NOT NULL,
      montant       REAL NOT NULL CHECK (montant > 0),
      methode       TEXT NOT NULL CHECK (methode IN (
                    'virement', 'cheque', 'especes', 'carte_bancaire',
                    'prelevement', 'paypal', 'autre')),
      reference     TEXT NOT NULL DEFAULT '',
      notes         TEXT NOT NULL DEFAULT '',
      created_at    TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
    )
  `);

  await database.execute(`
    CREATE TABLE IF NOT EXISTS settings (
      key        TEXT PRIMARY KEY,
      value      TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  await database.execute(`
    INSERT OR IGNORE INTO settings (key, value) VALUES
      ('setup_completed', 'false'),
      ('devis_validite_jours', '30'),
      ('devise', 'EUR')
  `);
}

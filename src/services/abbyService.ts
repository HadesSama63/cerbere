import { fetch } from "@tauri-apps/plugin-http";
import { getSetting } from "./settingsService";
import type { Client, Quote, QuoteItem, Invoice, InvoiceItem } from "@/types";

const ABBY_BASE_URL = "https://api.app-abby.com";

async function getApiKey(): Promise<string> {
  const key = await getSetting("abby_api_key");
  if (!key) throw new Error("Clé API Abby non configurée. Allez dans Paramètres.");
  return key;
}

async function abbyFetch(
  path: string,
  method: string,
  body?: unknown,
): Promise<unknown> {
  const apiKey = await getApiKey();
  const response = await fetch(`${ABBY_BASE_URL}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Abby API ${response.status}: ${errorText}`);
  }

  return response.json();
}

export async function testAbbyConnection(apiKey: string): Promise<void> {
  const response = await fetch(`${ABBY_BASE_URL}/v2/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(
      response.status === 401
        ? "Clé API invalide"
        : `Erreur ${response.status}`,
    );
  }
}

export async function syncClientToAbby(client: Client): Promise<void> {
  const isPro = client.type_client === "professionnel";
  const payload = {
    firstName: client.prenom || undefined,
    lastName: client.nom || undefined,
    companyName: isPro ? client.raison_sociale : undefined,
    email: client.email || undefined,
    phone: client.telephone || undefined,
    address: {
      street: client.adresse_rue || undefined,
      zipCode: client.adresse_code_postal || undefined,
      city: client.adresse_ville || undefined,
      country: "FR",
    },
    siret: client.siret || undefined,
    vatNumber: client.tva_numero || undefined,
    isCompany: isPro,
  };

  await abbyFetch("/v2/contacts", "POST", payload);
}

function mapItemsForAbby(
  items: (QuoteItem | InvoiceItem)[],
): unknown[] {
  return items.map((item) => ({
    description: item.designation,
    quantity: item.quantite,
    unitPrice: item.prix_unitaire_ht,
    vatRate: item.taux_tva,
    unit: item.unite,
  }));
}

export async function syncQuoteToAbby(
  quote: Quote & { items: QuoteItem[] },
  clientEmail?: string,
): Promise<void> {
  const payload = {
    number: quote.numero,
    date: quote.date_emission,
    validUntil: quote.date_validite,
    clientEmail: clientEmail || undefined,
    items: mapItemsForAbby(quote.items),
    notes: quote.notes || undefined,
    status: quote.statut,
  };

  await abbyFetch("/v2/quotes", "POST", payload);
}

export async function syncInvoiceToAbby(
  invoice: Invoice & { items: InvoiceItem[] },
  clientEmail?: string,
): Promise<void> {
  const payload = {
    number: invoice.numero,
    date: invoice.date_emission,
    dueDate: invoice.date_echeance,
    clientEmail: clientEmail || undefined,
    items: mapItemsForAbby(invoice.items),
    notes: invoice.notes || undefined,
    status: invoice.statut,
    type: invoice.type_facture === "avoir" ? "credit_note" : "invoice",
  };

  await abbyFetch("/v2/invoices", "POST", payload);
}

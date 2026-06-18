import { Document, Page, View, Text } from "@react-pdf/renderer";
import { styles } from "./styles";
import type { InvoiceWithItems } from "@/types";
import type { Company } from "@/types";

interface InvoicePdfProps {
  invoice: InvoiceWithItems;
  company: Company;
  clientName: string;
  clientAddress: string;
}

function fmt(n: number): string {
  return new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

function fmtDate(d: string): string {
  if (!d) return "";
  const [y, m, day] = d.split("-");
  return `${day}/${m}/${y}`;
}

export function InvoicePdf({
  invoice,
  company,
  clientName,
  clientAddress,
}: InvoicePdfProps) {
  const isAvoir = invoice.type_facture === "avoir";
  const title = isAvoir ? "AVOIR" : "FACTURE";

  const legalMentions: string[] = [];

  if (!company.tva_applicable) {
    legalMentions.push(
      "TVA non applicable, article 293 B du Code général des impôts.",
    );
  } else if (company.tva_numero) {
    legalMentions.push(`N° TVA intracommunautaire : ${company.tva_numero}`);
  }

  legalMentions.push(
    `${company.conditions_escompte || "Pas d'escompte pour paiement anticipé."}`,
  );

  if (company.taux_penalites_retard > 0) {
    legalMentions.push(
      `En cas de retard de paiement, des pénalités de ${company.taux_penalites_retard}% par an seront appliquées.`,
    );
  } else {
    legalMentions.push(
      "En cas de retard de paiement, des pénalités au taux d'intérêt légal majoré seront appliquées.",
    );
  }

  legalMentions.push(
    "Indemnité forfaitaire pour frais de recouvrement : 40,00 € (art. L.441-10 du Code de commerce).",
  );

  if (company.membre_association_agreee) {
    legalMentions.push(
      "Membre d'une association agréée, le règlement par chèque et carte bancaire est accepté.",
    );
  }

  const formeJur = company.forme_juridique === "EI" ? " — EI" : ` — ${company.forme_juridique}`;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.companyName}>{company.denomination}</Text>
            <Text style={styles.companyInfo}>
              {company.prenom} {company.nom}
              {formeJur}
            </Text>
            <Text style={styles.companyInfo}>{company.adresse_rue}</Text>
            <Text style={styles.companyInfo}>
              {company.adresse_code_postal} {company.adresse_ville}
            </Text>
            <Text style={styles.companyInfo}>
              SIREN : {company.siren} — SIRET : {company.siret}
            </Text>
            {company.telephone && (
              <Text style={styles.companyInfo}>Tél : {company.telephone}</Text>
            )}
            {company.email && (
              <Text style={styles.companyInfo}>{company.email}</Text>
            )}
          </View>
          <View style={{ width: 180, alignItems: "flex-end" }}>
            <Text style={styles.docTitle}>{title}</Text>
            <Text style={styles.docMeta}>N° {invoice.numero}</Text>
            <Text style={styles.docMeta}>
              Date : {fmtDate(invoice.date_emission)}
            </Text>
            {invoice.date_prestation && (
              <Text style={styles.docMeta}>
                Prestation : {fmtDate(invoice.date_prestation)}
              </Text>
            )}
            <Text style={styles.docMeta}>
              Échéance : {fmtDate(invoice.date_echeance)}
            </Text>
          </View>
        </View>

        {/* Client */}
        <View style={styles.clientBlock}>
          <Text style={styles.sectionTitle}>Client</Text>
          <Text style={styles.clientName}>{clientName}</Text>
          {clientAddress && (
            <Text style={styles.clientInfo}>{clientAddress}</Text>
          )}
        </View>

        {/* Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderText, styles.colDesignation]}>
              Désignation
            </Text>
            <Text style={[styles.tableHeaderText, styles.colQty]}>Qté</Text>
            <Text style={[styles.tableHeaderText, styles.colUnit]}>Unité</Text>
            <Text style={[styles.tableHeaderText, styles.colPrice]}>
              P.U. HT
            </Text>
            {company.tva_applicable && (
              <Text style={[styles.tableHeaderText, styles.colTva]}>TVA</Text>
            )}
            <Text style={[styles.tableHeaderText, styles.colTotal]}>
              Total HT
            </Text>
          </View>
          {invoice.items.map((item, i) => (
            <View
              key={i}
              style={[
                styles.tableRow,
                i % 2 === 1 ? { backgroundColor: "#fafbfc" } : {},
              ]}
            >
              <View style={styles.colDesignation}>
                <Text>{item.designation}</Text>
                {item.description ? (
                  <Text style={{ fontSize: 7, color: "#888", marginTop: 1 }}>
                    {item.description}
                  </Text>
                ) : null}
              </View>
              <Text style={styles.colQty}>{fmt(item.quantite)}</Text>
              <Text style={styles.colUnit}>{item.unite}</Text>
              <Text style={styles.colPrice}>{fmt(item.prix_unitaire_ht)} €</Text>
              {company.tva_applicable && (
                <Text style={styles.colTva}>{fmt(item.taux_tva)}%</Text>
              )}
              <Text style={[styles.colTotal, { fontFamily: "Helvetica-Bold" }]}>
                {fmt(item.total_ht)} €
              </Text>
            </View>
          ))}
        </View>

        {/* Totals */}
        <View style={styles.totalsBlock}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total HT</Text>
            <Text style={styles.totalValue}>{fmt(invoice.total_ht)} €</Text>
          </View>
          {company.tva_applicable && (
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>TVA</Text>
              <Text style={styles.totalValue}>{fmt(invoice.total_tva)} €</Text>
            </View>
          )}
          <View style={styles.totalGrandRow}>
            <Text style={styles.totalGrandLabel}>Total TTC</Text>
            <Text style={styles.totalGrandValue}>
              {fmt(invoice.total_ttc)} €
            </Text>
          </View>
        </View>

        {/* Bank details */}
        {company.iban && (
          <View style={styles.bankBlock}>
            <Text style={styles.bankTitle}>Coordonnées bancaires</Text>
            {company.banque_nom && (
              <Text style={styles.bankInfo}>{company.banque_nom}</Text>
            )}
            <Text style={styles.bankInfo}>IBAN : {company.iban}</Text>
            {company.bic && (
              <Text style={styles.bankInfo}>BIC : {company.bic}</Text>
            )}
          </View>
        )}

        {/* Legal footer */}
        <View style={styles.legalBlock}>
          {legalMentions.map((m, i) => (
            <Text key={i} style={styles.legalText}>
              {m}
            </Text>
          ))}
        </View>
      </Page>
    </Document>
  );
}

import { pdf } from "@react-pdf/renderer";
import { PDFDocument, PDFName, PDFString, PDFArray, PDFHexString } from "pdf-lib";
import { generateCiiXml, unitCodeMap } from "./generateCiiXml";
import { InvoicePdf } from "@/pdf/InvoicePdf";
import {
  DOC_TYPE_INVOICE,
  DOC_TYPE_CREDIT_NOTE,
  TAX_CATEGORY_STANDARD,
  TAX_CATEGORY_EXEMPT,
  CURRENCY_EUR,
  COUNTRY_FR,
} from "./constants";
import { calculateDocumentTotals } from "@/lib/calculations";
import { getInvoice } from "@/services/invoiceService";
import { getCompany } from "@/services/companyService";
import { getClient } from "@/services/clientService";
import { createElement } from "react";
import type { TvaRate } from "@/types";
import type { FacturXInvoice, FacturXLine, FacturXTaxBreakdown } from "./types";

export async function generateInvoicePdf(invoiceId: number): Promise<Uint8Array> {
  const invoice = await getInvoice(invoiceId);
  if (!invoice) throw new Error("Facture introuvable");

  const company = await getCompany();
  if (!company) throw new Error("Entreprise non configurée");

  const client = await getClient(invoice.client_id);
  if (!client) throw new Error("Client introuvable");

  const clientName =
    client.type_client === "professionnel" && client.raison_sociale
      ? client.raison_sociale
      : `${client.prenom} ${client.nom}`.trim();

  const clientAddress = [
    client.adresse_rue,
    `${client.adresse_code_postal} ${client.adresse_ville}`.trim(),
  ]
    .filter(Boolean)
    .join(", ");

  const element = createElement(InvoicePdf, {
    invoice,
    company,
    clientName,
    clientAddress,
  });

  const blob = await pdf(element as never).toBlob();
  return new Uint8Array(await blob.arrayBuffer());
}

export async function generateFacturXPdf(invoiceId: number): Promise<Uint8Array> {
  const pdfBytes = await generateInvoicePdf(invoiceId);

  const invoice = await getInvoice(invoiceId);
  if (!invoice) throw new Error("Facture introuvable");

  const company = await getCompany();
  if (!company) throw new Error("Entreprise non configurée");

  const client = await getClient(invoice.client_id);
  if (!client) throw new Error("Client introuvable");

  const clientName =
    client.type_client === "professionnel" && client.raison_sociale
      ? client.raison_sociale
      : `${client.prenom} ${client.nom}`.trim();

  const totals = calculateDocumentTotals(
    invoice.items.map((i) => ({
      total_ht: i.total_ht,
      taux_tva: i.taux_tva as TvaRate,
      total_tva: i.total_tva,
    })),
  );

  const lines: FacturXLine[] = invoice.items.map((item, idx) => ({
    id: String(idx + 1),
    name: item.designation,
    quantity: item.quantite,
    unitCode: unitCodeMap(item.unite),
    unitPrice: item.prix_unitaire_ht,
    lineTotal: item.total_ht,
    vatRate: company.tva_applicable ? item.taux_tva : 0,
    vatCategoryCode: company.tva_applicable && item.taux_tva > 0
      ? TAX_CATEGORY_STANDARD
      : TAX_CATEGORY_EXEMPT,
  }));

  const taxBreakdown: FacturXTaxBreakdown[] = totals.tvaBreakdown.map((tb) => ({
    basisAmount: tb.baseHt,
    taxAmount: tb.montantTva,
    vatRate: tb.taux,
    categoryCode: tb.taux > 0 ? TAX_CATEGORY_STANDARD : TAX_CATEGORY_EXEMPT,
  }));

  const facturXData: FacturXInvoice = {
    invoiceNumber: invoice.numero,
    typeCode: invoice.type_facture === "avoir" ? DOC_TYPE_CREDIT_NOTE : DOC_TYPE_INVOICE,
    issueDate: invoice.date_emission,
    seller: {
      name: company.denomination,
      street: company.adresse_rue,
      city: company.adresse_ville,
      postcode: company.adresse_code_postal,
      country: COUNTRY_FR,
      siret: company.siret,
      vatId: company.tva_applicable ? company.tva_numero : undefined,
      email: company.email || undefined,
    },
    buyer: {
      name: clientName,
      street: client.adresse_rue,
      city: client.adresse_ville,
      postcode: client.adresse_code_postal,
      country: COUNTRY_FR,
      siret: client.siret || undefined,
      vatId: client.tva_numero || undefined,
      email: client.email || undefined,
    },
    currencyCode: CURRENCY_EUR,
    lines,
    taxBreakdown,
    lineTotalAmount: totals.totalHt,
    taxBasisTotalAmount: totals.totalHt,
    taxTotalAmount: totals.totalTva,
    grandTotalAmount: totals.totalTtc,
    duePayableAmount: Math.max(0, totals.totalTtc - invoice.montant_paye),
    paymentTerms: invoice.conditions_paiement || undefined,
  };

  const xmlString = generateCiiXml(facturXData);
  return embedXmlInPdf(pdfBytes, xmlString);
}

async function embedXmlInPdf(
  pdfBytes: Uint8Array,
  xmlString: string,
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(pdfBytes);
  const xmlBytes = new TextEncoder().encode(xmlString);

  const xmlStream = pdfDoc.context.stream(xmlBytes, {
    Type: PDFName.of("EmbeddedFile"),
    Subtype: PDFName.of("text/xml"),
    Length: xmlBytes.length,
  });
  const xmlStreamRef = pdfDoc.context.register(xmlStream);

  const fileSpecDict = pdfDoc.context.obj({
    Type: PDFName.of("Filespec"),
    F: PDFString.of("factur-x.xml"),
    UF: PDFHexString.fromText("factur-x.xml"),
    Desc: PDFString.of("Factur-X XML invoice"),
    AFRelationship: PDFName.of("Alternative"),
    EF: pdfDoc.context.obj({
      F: xmlStreamRef,
      UF: xmlStreamRef,
    }),
  });
  const fileSpecRef = pdfDoc.context.register(fileSpecDict);

  const namesDict = pdfDoc.context.obj({
    Names: pdfDoc.context.obj([
      PDFHexString.fromText("factur-x.xml"),
      fileSpecRef,
    ]),
  });
  const namesRef = pdfDoc.context.register(namesDict);

  const catalog = pdfDoc.catalog;
  catalog.set(PDFName.of("AF"), pdfDoc.context.obj([fileSpecRef]));
  catalog.set(
    PDFName.of("Names"),
    pdfDoc.context.obj({
      EmbeddedFiles: namesRef,
    }),
  );

  const xmpMetadata = buildXmpMetadata(pdfDoc);
  const metadataStream = pdfDoc.context.stream(
    new TextEncoder().encode(xmpMetadata),
    {
      Type: PDFName.of("Metadata"),
      Subtype: PDFName.of("XML"),
      Length: new TextEncoder().encode(xmpMetadata).length,
    },
  );
  const metadataRef = pdfDoc.context.register(metadataStream);
  catalog.set(PDFName.of("Metadata"), metadataRef);

  return pdfDoc.save();
}

function buildXmpMetadata(pdfDoc: PDFDocument): string {
  const id = pdfDoc.context.trailerInfo.ID;
  const docId = id instanceof PDFArray ? "factur-x-document" : "factur-x-document";

  return `<?xpacket begin="﻿" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
  <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
    <rdf:Description rdf:about=""
      xmlns:dc="http://purl.org/dc/elements/1.1/"
      xmlns:pdf="http://ns.adobe.com/pdf/1.3/"
      xmlns:pdfaid="http://www.aiim.org/pdfa/ns/id/"
      xmlns:fx="urn:factur-x:pdfa:CrossIndustryDocument:invoice:1p0#">
      <dc:title><rdf:Alt><rdf:li xml:lang="x-default">${docId}</rdf:li></rdf:Alt></dc:title>
      <dc:creator><rdf:Seq><rdf:li>Cerbère</rdf:li></rdf:Seq></dc:creator>
      <pdf:Producer>Cerbère / pdf-lib</pdf:Producer>
      <pdfaid:part>3</pdfaid:part>
      <pdfaid:conformance>B</pdfaid:conformance>
      <fx:DocumentType>INVOICE</fx:DocumentType>
      <fx:DocumentFileName>factur-x.xml</fx:DocumentFileName>
      <fx:Version>1.0</fx:Version>
      <fx:ConformanceLevel>BASIC</fx:ConformanceLevel>
    </rdf:Description>
  </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`;
}

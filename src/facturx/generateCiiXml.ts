import {
  CII_NAMESPACES,
  FACTURX_PROFILE_BASIC,
  DATE_FORMAT_CODE,
} from "./constants";
import type { FacturXInvoice } from "./types";

function esc(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function amt(n: number): string {
  return n.toFixed(2);
}

function ciiDate(dateStr: string): string {
  return dateStr.replace(/-/g, "");
}

function unitCodeMap(unite: string): string {
  const map: Record<string, string> = {
    "unité": "C62",
    heure: "HUR",
    jour: "DAY",
    forfait: "LS",
    "m²": "MTK",
    kg: "KGM",
    lot: "LS",
    "pièce": "C62",
    "mètre linéaire": "MTR",
  };
  return map[unite] || "C62";
}

export { unitCodeMap };

export function generateCiiXml(invoice: FacturXInvoice): string {
  const lines = invoice.lines
    .map(
      (line) => `
    <ram:IncludedSupplyChainTradeLineItem>
      <ram:AssociatedDocumentLineDocument>
        <ram:LineID>${esc(line.id)}</ram:LineID>
      </ram:AssociatedDocumentLineDocument>
      <ram:SpecifiedTradeProduct>
        <ram:Name>${esc(line.name)}</ram:Name>
      </ram:SpecifiedTradeProduct>
      <ram:SpecifiedLineTradeAgreement>
        <ram:NetPriceProductTradePrice>
          <ram:ChargeAmount>${amt(line.unitPrice)}</ram:ChargeAmount>
        </ram:NetPriceProductTradePrice>
      </ram:SpecifiedLineTradeAgreement>
      <ram:SpecifiedLineTradeDelivery>
        <ram:BilledQuantity unitCode="${esc(line.unitCode)}">${amt(line.quantity)}</ram:BilledQuantity>
      </ram:SpecifiedLineTradeDelivery>
      <ram:SpecifiedLineTradeSettlement>
        <ram:ApplicableTradeTax>
          <ram:TypeCode>VAT</ram:TypeCode>
          <ram:CategoryCode>${esc(line.vatCategoryCode)}</ram:CategoryCode>
          <ram:RateApplicablePercent>${amt(line.vatRate)}</ram:RateApplicablePercent>
        </ram:ApplicableTradeTax>
        <ram:SpecifiedTradeSettlementLineMonetarySummation>
          <ram:LineTotalAmount>${amt(line.lineTotal)}</ram:LineTotalAmount>
        </ram:SpecifiedTradeSettlementLineMonetarySummation>
      </ram:SpecifiedLineTradeSettlement>
    </ram:IncludedSupplyChainTradeLineItem>`,
    )
    .join("");

  const taxBreakdown = invoice.taxBreakdown
    .map(
      (tax) => `
        <ram:ApplicableTradeTax>
          <ram:CalculatedAmount>${amt(tax.taxAmount)}</ram:CalculatedAmount>
          <ram:TypeCode>VAT</ram:TypeCode>
          <ram:BasisAmount>${amt(tax.basisAmount)}</ram:BasisAmount>
          <ram:CategoryCode>${esc(tax.categoryCode)}</ram:CategoryCode>
          <ram:RateApplicablePercent>${amt(tax.vatRate)}</ram:RateApplicablePercent>
        </ram:ApplicableTradeTax>`,
    )
    .join("");

  function partyBlock(party: typeof invoice.seller, tag: string): string {
    return `
      <${tag}>
        <ram:Name>${esc(party.name)}</ram:Name>
        ${party.siret ? `<ram:SpecifiedLegalOrganization><ram:ID schemeID="0002">${esc(party.siret)}</ram:ID></ram:SpecifiedLegalOrganization>` : ""}
        <ram:PostalTradeAddress>
          <ram:PostcodeCode>${esc(party.postcode)}</ram:PostcodeCode>
          <ram:LineOne>${esc(party.street)}</ram:LineOne>
          <ram:CityName>${esc(party.city)}</ram:CityName>
          <ram:CountryID>${esc(party.country)}</ram:CountryID>
        </ram:PostalTradeAddress>
        ${party.email ? `<ram:URIUniversalCommunication><ram:URIID schemeID="EM">${esc(party.email)}</ram:URIID></ram:URIUniversalCommunication>` : ""}
        ${party.vatId ? `<ram:SpecifiedTaxRegistration><ram:ID schemeID="VA">${esc(party.vatId)}</ram:ID></ram:SpecifiedTaxRegistration>` : ""}
      </${tag}>`;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<rsm:CrossIndustryInvoice
  xmlns:rsm="${CII_NAMESPACES.rsm}"
  xmlns:ram="${CII_NAMESPACES.ram}"
  xmlns:qdt="${CII_NAMESPACES.qdt}"
  xmlns:udt="${CII_NAMESPACES.udt}">
  <rsm:ExchangedDocumentContext>
    <ram:GuidelineSpecifiedDocumentContextParameter>
      <ram:ID>${FACTURX_PROFILE_BASIC}</ram:ID>
    </ram:GuidelineSpecifiedDocumentContextParameter>
  </rsm:ExchangedDocumentContext>
  <rsm:ExchangedDocument>
    <ram:ID>${esc(invoice.invoiceNumber)}</ram:ID>
    <ram:TypeCode>${esc(invoice.typeCode)}</ram:TypeCode>
    <ram:IssueDateTime>
      <udt:DateTimeString format="${DATE_FORMAT_CODE}">${ciiDate(invoice.issueDate)}</udt:DateTimeString>
    </ram:IssueDateTime>
  </rsm:ExchangedDocument>
  <rsm:SupplyChainTradeTransaction>
${lines}
    <ram:ApplicableHeaderTradeAgreement>
${partyBlock(invoice.seller, "ram:SellerTradeParty")}
${partyBlock(invoice.buyer, "ram:BuyerTradeParty")}
      ${invoice.buyerReference ? `<ram:BuyerReference>${esc(invoice.buyerReference)}</ram:BuyerReference>` : ""}
    </ram:ApplicableHeaderTradeAgreement>
    <ram:ApplicableHeaderTradeDelivery/>
    <ram:ApplicableHeaderTradeSettlement>
      <ram:InvoiceCurrencyCode>${esc(invoice.currencyCode)}</ram:InvoiceCurrencyCode>
${taxBreakdown}
      ${invoice.paymentTerms ? `<ram:SpecifiedTradePaymentTerms><ram:Description>${esc(invoice.paymentTerms)}</ram:Description></ram:SpecifiedTradePaymentTerms>` : ""}
      <ram:SpecifiedTradeSettlementHeaderMonetarySummation>
        <ram:LineTotalAmount>${amt(invoice.lineTotalAmount)}</ram:LineTotalAmount>
        <ram:TaxBasisTotalAmount>${amt(invoice.taxBasisTotalAmount)}</ram:TaxBasisTotalAmount>
        <ram:TaxTotalAmount currencyID="${esc(invoice.currencyCode)}">${amt(invoice.taxTotalAmount)}</ram:TaxTotalAmount>
        <ram:GrandTotalAmount>${amt(invoice.grandTotalAmount)}</ram:GrandTotalAmount>
        <ram:DuePayableAmount>${amt(invoice.duePayableAmount)}</ram:DuePayableAmount>
      </ram:SpecifiedTradeSettlementHeaderMonetarySummation>
    </ram:ApplicableHeaderTradeSettlement>
  </rsm:SupplyChainTradeTransaction>
</rsm:CrossIndustryInvoice>`;
}

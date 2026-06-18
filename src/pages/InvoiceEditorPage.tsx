import { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { PageHeader } from "@/components/shared/PageHeader";
import { ClientSelect } from "@/components/shared/ClientSelect";
import {
  LineItemsEditor,
  type LineItem,
} from "@/components/shared/LineItemsEditor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Save } from "lucide-react";
import { getInvoice } from "@/services/invoiceService";
import { getQuote } from "@/services/quoteService";
import { getCompany } from "@/services/companyService";
import { useInvoiceStore } from "@/stores/useInvoiceStore";

export function InvoiceEditorPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const fromQuoteId = searchParams.get("from_quote");
  const isEdit = !!id;
  const { addInvoice, editInvoice } = useInvoiceStore();

  const [clientId, setClientId] = useState<number | null>(null);
  const [quoteId, setQuoteId] = useState<number | null>(null);
  const [dateEmission, setDateEmission] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [datePrestation, setDatePrestation] = useState("");
  const [dateEcheance, setDateEcheance] = useState(
    new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
  );
  const [notes, setNotes] = useState("");
  const [conditionsPaiement, setConditionsPaiement] = useState("");
  const [items, setItems] = useState<LineItem[]>([]);
  const [tvaApplicable, setTvaApplicable] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function init() {
      const company = await getCompany();
      if (company) {
        setTvaApplicable(company.tva_applicable);
        setConditionsPaiement(
          `Paiement à ${company.delai_paiement_jours} jours`,
        );
      }

      if (isEdit && id) {
        const invoice = await getInvoice(Number(id));
        if (!invoice) {
          navigate("/invoices", { replace: true });
          return;
        }
        setClientId(invoice.client_id);
        setQuoteId(invoice.quote_id);
        setDateEmission(invoice.date_emission);
        setDatePrestation(invoice.date_prestation);
        setDateEcheance(invoice.date_echeance);
        setNotes(invoice.notes);
        setConditionsPaiement(invoice.conditions_paiement);
        setItems(
          invoice.items.map((i) => ({
            product_id: i.product_id,
            reference: i.reference,
            designation: i.designation,
            description: i.description,
            quantite: i.quantite,
            unite: i.unite,
            prix_unitaire_ht: i.prix_unitaire_ht,
            taux_tva: i.taux_tva,
            remise_type: i.remise_type,
            remise_valeur: i.remise_valeur,
            total_ht: i.total_ht,
            total_tva: i.total_tva,
            total_ttc: i.total_ttc,
          })),
        );
      } else if (fromQuoteId) {
        const quote = await getQuote(Number(fromQuoteId));
        if (quote) {
          setClientId(quote.client_id);
          setQuoteId(quote.id);
          setNotes(quote.notes);
          setItems(
            quote.items.map((i) => ({
              product_id: i.product_id,
              reference: i.reference,
              designation: i.designation,
              description: i.description,
              quantite: i.quantite,
              unite: i.unite,
              prix_unitaire_ht: i.prix_unitaire_ht,
              taux_tva: i.taux_tva,
              remise_type: i.remise_type,
              remise_valeur: i.remise_valeur,
              total_ht: i.total_ht,
              total_tva: i.total_tva,
              total_ttc: i.total_ttc,
            })),
          );
        }
      }

      setLoading(false);
    }
    init();
  }, [id, fromQuoteId, isEdit, navigate]);

  async function handleSave() {
    if (!clientId || items.length === 0) return;
    setSaving(true);
    try {
      const data = {
        type_facture: "facture" as const,
        client_id: clientId,
        quote_id: quoteId,
        avoir_de_facture_id: null,
        date_emission: dateEmission,
        date_prestation: datePrestation,
        date_echeance: dateEcheance,
        notes,
        conditions_paiement: conditionsPaiement,
        items: items.map((i) => ({ ...i, position: 0, invoice_id: 0 })),
      };
      if (isEdit) {
        await editInvoice(Number(id), data);
        navigate(`/invoices/${id}`, { replace: true });
      } else {
        const newId = await addInvoice(data);
        navigate(`/invoices/${newId}`, { replace: true });
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) return null;

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          isEdit
            ? "Modifier la facture"
            : fromQuoteId
              ? "Facture depuis devis"
              : "Nouvelle facture"
        }
        action={
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="border-zinc-700"
              onClick={() => navigate("/invoices")}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving || !clientId || items.length === 0}
            >
              <Save className="mr-2 h-4 w-4" />
              {saving ? "Enregistrement..." : "Enregistrer"}
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="border-zinc-800 bg-zinc-900 lg:col-span-1">
          <CardContent className="space-y-4 p-5">
            <div>
              <Label>Client *</Label>
              <div className="mt-1.5">
                <ClientSelect
                  value={clientId}
                  onChange={(cid) => setClientId(cid)}
                />
              </div>
            </div>
            <div>
              <Label>Date d'émission</Label>
              <Input
                type="date"
                value={dateEmission}
                onChange={(e) => setDateEmission(e.target.value)}
                className="mt-1.5 border-zinc-700 bg-zinc-800/50"
              />
            </div>
            <div>
              <Label>Date de prestation</Label>
              <Input
                type="date"
                value={datePrestation}
                onChange={(e) => setDatePrestation(e.target.value)}
                className="mt-1.5 border-zinc-700 bg-zinc-800/50"
              />
            </div>
            <div>
              <Label>Date d'échéance</Label>
              <Input
                type="date"
                value={dateEcheance}
                onChange={(e) => setDateEcheance(e.target.value)}
                className="mt-1.5 border-zinc-700 bg-zinc-800/50"
              />
            </div>
            <div>
              <Label>Conditions de paiement</Label>
              <Textarea
                value={conditionsPaiement}
                onChange={(e) => setConditionsPaiement(e.target.value)}
                rows={2}
                className="mt-1.5 border-zinc-700 bg-zinc-800/50"
              />
            </div>
            <div>
              <Label>Notes</Label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Notes internes..."
                className="mt-1.5 border-zinc-700 bg-zinc-800/50"
              />
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-2">
          <h3 className="mb-3 text-sm font-medium text-zinc-400">
            Lignes de la facture
          </h3>
          <LineItemsEditor
            items={items}
            onChange={setItems}
            tvaApplicable={tvaApplicable}
          />
        </div>
      </div>
    </div>
  );
}

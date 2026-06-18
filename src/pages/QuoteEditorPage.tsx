import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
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
import { getQuote } from "@/services/quoteService";
import { useQuoteStore } from "@/stores/useQuoteStore";
import { getCompany } from "@/services/companyService";

export function QuoteEditorPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const { addQuote, editQuote } = useQuoteStore();

  const [clientId, setClientId] = useState<number | null>(null);
  const [dateEmission, setDateEmission] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [dateValidite, setDateValidite] = useState(
    new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
  );
  const [notes, setNotes] = useState("");
  const [conditions, setConditions] = useState("");
  const [items, setItems] = useState<LineItem[]>([]);
  const [tvaApplicable, setTvaApplicable] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    getCompany().then((c) => {
      if (c) setTvaApplicable(c.tva_applicable);
    });
  }, []);

  useEffect(() => {
    if (!id) return;
    getQuote(Number(id)).then((quote) => {
      if (!quote) {
        navigate("/quotes", { replace: true });
        return;
      }
      setClientId(quote.client_id);
      setDateEmission(quote.date_emission);
      setDateValidite(quote.date_validite);
      setNotes(quote.notes);
      setConditions(quote.conditions);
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
      setLoading(false);
    });
  }, [id, navigate]);

  async function handleSave() {
    if (!clientId || items.length === 0) return;
    setSaving(true);
    try {
      const data = {
        client_id: clientId,
        date_emission: dateEmission,
        date_validite: dateValidite,
        notes,
        conditions,
        items: items.map((i) => ({ ...i, position: 0 })),
      };
      if (isEdit) {
        await editQuote(Number(id), data);
        navigate(`/quotes/${id}`, { replace: true });
      } else {
        const newId = await addQuote(data);
        navigate(`/quotes/${newId}`, { replace: true });
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) return null;

  return (
    <div className="space-y-6">
      <PageHeader
        title={isEdit ? "Modifier le devis" : "Nouveau devis"}
        action={
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="border-zinc-700"
              onClick={() => navigate("/quotes")}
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
                  onChange={(id) => setClientId(id)}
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
              <Label>Date de validité</Label>
              <Input
                type="date"
                value={dateValidite}
                onChange={(e) => setDateValidite(e.target.value)}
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
            <div>
              <Label>Conditions</Label>
              <Textarea
                value={conditions}
                onChange={(e) => setConditions(e.target.value)}
                rows={3}
                placeholder="Conditions particulières..."
                className="mt-1.5 border-zinc-700 bg-zinc-800/50"
              />
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-2">
          <h3 className="mb-3 text-sm font-medium text-zinc-400">
            Lignes du devis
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

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ArrowLeft,
  Send,
  Check,
  X,
  Copy,
  Pencil,
  Trash2,
  Receipt,
  Cloud,
  CheckCircle,
} from "lucide-react";
import { getQuote } from "@/services/quoteService";
import { syncQuoteToAbby } from "@/services/abbyService";
import { useQuoteStore } from "@/stores/useQuoteStore";
import { formatCurrency, formatDate } from "@/lib/formatters";
import type { QuoteWithItems, QuoteStatus } from "@/types";

export function QuoteDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { changeStatus, removeQuote, duplicate } = useQuoteStore();
  const [quote, setQuote] = useState<QuoteWithItems | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [abbySyncing, setAbbySyncing] = useState(false);
  const [abbySynced, setAbbySynced] = useState(false);

  function load() {
    if (!id) return;
    setLoading(true);
    getQuote(Number(id))
      .then((q) => {
        if (!q) navigate("/quotes", { replace: true });
        else setQuote(q);
      })
      .finally(() => setLoading(false));
  }

  useEffect(load, [id, navigate]);

  async function handleStatus(statut: QuoteStatus) {
    if (!id) return;
    await changeStatus(Number(id), statut);
    load();
  }

  async function handleDuplicate() {
    if (!id) return;
    const newId = await duplicate(Number(id));
    navigate(`/quotes/${newId}`);
  }

  async function handleDelete() {
    if (!id) return;
    await removeQuote(Number(id));
    navigate("/quotes", { replace: true });
  }

  if (loading || !quote) {
    return <LoadingSpinner text="Chargement du devis..." />;
  }

  const isDraft = quote.statut === "brouillon";
  const isSent = quote.statut === "envoye";

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Devis ${quote.numero}`}
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              className="border-zinc-700"
              onClick={() => navigate("/quotes")}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour
            </Button>
            {isDraft && (
              <>
                <Button
                  variant="outline"
                  className="border-zinc-700"
                  onClick={() => navigate(`/quotes/${id}/edit`)}
                >
                  <Pencil className="mr-2 h-4 w-4" />
                  Modifier
                </Button>
                <Button onClick={() => handleStatus("envoye")}>
                  <Send className="mr-2 h-4 w-4" />
                  Envoyer
                </Button>
              </>
            )}
            {isSent && (
              <>
                <Button
                  variant="secondary"
                  onClick={() => handleStatus("accepte")}
                >
                  <Check className="mr-2 h-4 w-4" />
                  Accepter
                </Button>
                <Button
                  variant="outline"
                  className="border-zinc-700"
                  onClick={() => handleStatus("refuse")}
                >
                  <X className="mr-2 h-4 w-4" />
                  Refuser
                </Button>
              </>
            )}
            {quote.statut === "accepte" && !quote.converted_to_invoice_id && (
              <Button onClick={() => navigate(`/invoices/new?from_quote=${id}`)}>
                <Receipt className="mr-2 h-4 w-4" />
                Convertir en facture
              </Button>
            )}
            <Button
              variant="outline"
              className="border-zinc-700"
              disabled={abbySyncing}
              onClick={async () => {
                if (!quote) return;
                setAbbySyncing(true);
                try {
                  await syncQuoteToAbby(quote);
                  setAbbySynced(true);
                  setTimeout(() => setAbbySynced(false), 3000);
                } catch (e) {
                  alert(e instanceof Error ? e.message : "Erreur sync Abby");
                } finally {
                  setAbbySyncing(false);
                }
              }}
            >
              {abbySynced ? (
                <CheckCircle className="mr-2 h-4 w-4 text-emerald-400" />
              ) : (
                <Cloud className="mr-2 h-4 w-4" />
              )}
              {abbySyncing ? "Envoi..." : abbySynced ? "Envoyé !" : "Abby"}
            </Button>
            <Button
              variant="outline"
              className="border-zinc-700"
              onClick={handleDuplicate}
            >
              <Copy className="mr-2 h-4 w-4" />
              Dupliquer
            </Button>
            {isDraft && (
              <Button
                variant="outline"
                className="border-zinc-700 text-red-400 hover:text-red-300"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Supprimer
              </Button>
            )}
          </div>
        }
      />

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Card className="border-zinc-800 bg-zinc-900">
          <CardContent className="p-4">
            <p className="text-xs text-zinc-500">Statut</p>
            <div className="mt-1">
              <StatusBadge status={quote.statut} type="quote" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-zinc-800 bg-zinc-900">
          <CardContent className="p-4">
            <p className="text-xs text-zinc-500">Client</p>
            <p className="mt-1 text-sm font-medium text-zinc-200">
              {quote.client_nom}
            </p>
          </CardContent>
        </Card>
        <Card className="border-zinc-800 bg-zinc-900">
          <CardContent className="p-4">
            <p className="text-xs text-zinc-500">Date d'émission</p>
            <p className="mt-1 text-sm font-medium text-zinc-200">
              {formatDate(quote.date_emission)}
            </p>
          </CardContent>
        </Card>
        <Card className="border-zinc-800 bg-zinc-900">
          <CardContent className="p-4">
            <p className="text-xs text-zinc-500">Validité</p>
            <p className="mt-1 text-sm font-medium text-zinc-200">
              {formatDate(quote.date_validite)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Line items table */}
      <Card className="border-zinc-800 bg-zinc-900">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-zinc-400">
            Lignes
          </CardTitle>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-800 hover:bg-transparent">
                <TableHead className="text-zinc-400">Désignation</TableHead>
                <TableHead className="text-right text-zinc-400">Qté</TableHead>
                <TableHead className="text-zinc-400">Unité</TableHead>
                <TableHead className="text-right text-zinc-400">
                  P.U. HT
                </TableHead>
                <TableHead className="text-right text-zinc-400">TVA</TableHead>
                <TableHead className="text-right text-zinc-400">
                  Total HT
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {quote.items.map((item) => (
                <TableRow
                  key={item.id}
                  className="border-zinc-800/50"
                >
                  <TableCell>
                    <span className="text-zinc-200">{item.designation}</span>
                    {item.reference && (
                      <span className="ml-2 font-mono text-xs text-zinc-500">
                        {item.reference}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-mono text-zinc-300">
                    {item.quantite}
                  </TableCell>
                  <TableCell className="text-zinc-400">{item.unite}</TableCell>
                  <TableCell className="text-right font-mono text-zinc-300">
                    {formatCurrency(item.prix_unitaire_ht)}
                  </TableCell>
                  <TableCell className="text-right text-zinc-400">
                    {item.taux_tva} %
                  </TableCell>
                  <TableCell className="text-right font-mono text-zinc-200">
                    {formatCurrency(item.total_ht)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="flex justify-end border-t border-zinc-800 p-4">
            <div className="w-56 space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-zinc-400">Total HT</span>
                <span className="font-mono text-zinc-200">
                  {formatCurrency(quote.total_ht)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-zinc-400">TVA</span>
                <span className="font-mono text-zinc-200">
                  {formatCurrency(quote.total_tva)}
                </span>
              </div>
              <div className="flex justify-between border-t border-zinc-800 pt-1 text-base font-semibold">
                <span className="text-zinc-300">Total TTC</span>
                <span className="font-mono text-zinc-50">
                  {formatCurrency(quote.total_ttc)}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {(quote.notes || quote.conditions) && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {quote.notes && (
            <Card className="border-zinc-800 bg-zinc-900">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-zinc-400">
                  Notes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm text-zinc-300">
                  {quote.notes}
                </p>
              </CardContent>
            </Card>
          )}
          {quote.conditions && (
            <Card className="border-zinc-800 bg-zinc-900">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-zinc-400">
                  Conditions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm text-zinc-300">
                  {quote.conditions}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Supprimer le devis"
        description={`Supprimer définitivement le devis ${quote.numero} ? Cette action est irréversible.`}
        confirmLabel="Supprimer"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  );
}

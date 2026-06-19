import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { PaymentForm } from "@/components/invoices/PaymentForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  CreditCard,
  Pencil,
  Ban,
  Trash2,
  Download,
  FileCheck,
  Cloud,
  CheckCircle,
} from "lucide-react";
import { getInvoice } from "@/services/invoiceService";
import { getPayments, deletePayment } from "@/services/paymentService";
import { useInvoiceStore } from "@/stores/useInvoiceStore";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { PAYMENT_METHODS } from "@/lib/constants";
import { generateInvoicePdf, generateFacturXPdf } from "@/facturx/buildFacturX";
import { syncInvoiceToAbby } from "@/services/abbyService";
import type { InvoiceWithItems, Payment } from "@/types";

export function InvoiceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { send, cancel } = useInvoiceStore();
  const [invoice, setInvoice] = useState<InvoiceWithItems | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [abbySyncing, setAbbySyncing] = useState(false);
  const [abbySynced, setAbbySynced] = useState(false);

  function load() {
    if (!id) return;
    setLoading(true);
    Promise.all([getInvoice(Number(id)), getPayments(Number(id))])
      .then(([inv, pays]) => {
        if (!inv) navigate("/invoices", { replace: true });
        else {
          setInvoice(inv);
          setPayments(pays);
        }
      })
      .finally(() => setLoading(false));
  }

  useEffect(load, [id, navigate]);

  async function handleSend() {
    if (!id) return;
    await send(Number(id));
    load();
  }

  async function handleCancel() {
    if (!id) return;
    await cancel(Number(id));
    load();
  }

  async function handleDeletePayment(paymentId: number) {
    if (!id) return;
    await deletePayment(paymentId, Number(id));
    load();
  }

  if (loading || !invoice) {
    return <LoadingSpinner text="Chargement de la facture..." />;
  }

  const [downloading, setDownloading] = useState(false);

  async function handleDownloadPdf(facturX: boolean) {
    if (!id) return;
    setDownloading(true);
    try {
      const bytes = facturX
        ? await generateFacturXPdf(Number(id))
        : await generateInvoicePdf(Number(id));
      const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${invoice!.numero}${facturX ? "_facturx" : ""}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Erreur PDF:", e);
    } finally {
      setDownloading(false);
    }
  }

  const isDraft = invoice.statut === "brouillon";
  const canPay =
    invoice.statut === "envoyee" || invoice.statut === "partiellement_payee";
  const remaining = Math.max(
    0,
    Math.round((invoice.total_ttc - invoice.montant_paye) * 100) / 100,
  );
  const isAvoir = invoice.type_facture === "avoir";

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${isAvoir ? "Avoir" : "Facture"} ${invoice.numero}`}
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              className="border-zinc-700"
              onClick={() => navigate("/invoices")}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour
            </Button>
            {isDraft && (
              <>
                <Button
                  variant="outline"
                  className="border-zinc-700"
                  onClick={() => navigate(`/invoices/${id}/edit`)}
                >
                  <Pencil className="mr-2 h-4 w-4" />
                  Modifier
                </Button>
                <Button onClick={handleSend}>
                  <Send className="mr-2 h-4 w-4" />
                  Envoyer
                </Button>
              </>
            )}
            {canPay && (
              <Button onClick={() => setPaymentOpen(true)}>
                <CreditCard className="mr-2 h-4 w-4" />
                Encaisser
              </Button>
            )}
            <Button
              variant="outline"
              className="border-zinc-700"
              disabled={downloading}
              onClick={() => handleDownloadPdf(false)}
            >
              <Download className="mr-2 h-4 w-4" />
              PDF
            </Button>
            <Button
              variant="outline"
              className="border-zinc-700"
              disabled={downloading}
              onClick={() => handleDownloadPdf(true)}
            >
              <FileCheck className="mr-2 h-4 w-4" />
              Factur-X
            </Button>
            <Button
              variant="outline"
              className="border-zinc-700"
              disabled={abbySyncing}
              onClick={async () => {
                if (!invoice) return;
                setAbbySyncing(true);
                try {
                  await syncInvoiceToAbby(invoice);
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
            {invoice.statut !== "annulee" && invoice.statut !== "brouillon" && (
              <Button
                variant="outline"
                className="border-zinc-700 text-red-400 hover:text-red-300"
                onClick={() => setCancelOpen(true)}
              >
                <Ban className="mr-2 h-4 w-4" />
                Annuler
              </Button>
            )}
          </div>
        }
      />

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-5">
        <Card className="border-zinc-800 bg-zinc-900">
          <CardContent className="p-4">
            <p className="text-xs text-zinc-500">Statut</p>
            <div className="mt-1">
              <StatusBadge status={invoice.statut} type="invoice" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-zinc-800 bg-zinc-900">
          <CardContent className="p-4">
            <p className="text-xs text-zinc-500">Client</p>
            <p className="mt-1 text-sm font-medium text-zinc-200">
              {invoice.client_nom}
            </p>
          </CardContent>
        </Card>
        <Card className="border-zinc-800 bg-zinc-900">
          <CardContent className="p-4">
            <p className="text-xs text-zinc-500">Émission</p>
            <p className="mt-1 text-sm font-medium text-zinc-200">
              {formatDate(invoice.date_emission)}
            </p>
          </CardContent>
        </Card>
        <Card className="border-zinc-800 bg-zinc-900">
          <CardContent className="p-4">
            <p className="text-xs text-zinc-500">Échéance</p>
            <p className="mt-1 text-sm font-medium text-zinc-200">
              {formatDate(invoice.date_echeance)}
            </p>
          </CardContent>
        </Card>
        <Card className="border-zinc-800 bg-zinc-900">
          <CardContent className="p-4">
            <p className="text-xs text-zinc-500">Restant dû</p>
            <p className="mt-1 text-sm font-semibold text-zinc-50">
              {formatCurrency(remaining)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Items */}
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
              {invoice.items.map((item) => (
                <TableRow key={item.id} className="border-zinc-800/50">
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
                  {formatCurrency(invoice.total_ht)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-zinc-400">TVA</span>
                <span className="font-mono text-zinc-200">
                  {formatCurrency(invoice.total_tva)}
                </span>
              </div>
              <div className="flex justify-between border-t border-zinc-800 pt-1 text-base font-semibold">
                <span className="text-zinc-300">Total TTC</span>
                <span className="font-mono text-zinc-50">
                  {formatCurrency(invoice.total_ttc)}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payments */}
      {payments.length > 0 && (
        <Card className="border-zinc-800 bg-zinc-900">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-zinc-400">
              Paiements ({payments.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="px-0 pb-0">
            <Table>
              <TableHeader>
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableHead className="text-zinc-400">Date</TableHead>
                  <TableHead className="text-zinc-400">Mode</TableHead>
                  <TableHead className="text-zinc-400">Référence</TableHead>
                  <TableHead className="text-right text-zinc-400">
                    Montant
                  </TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((p) => (
                  <TableRow key={p.id} className="border-zinc-800/50">
                    <TableCell className="text-zinc-300">
                      {formatDate(p.date_paiement)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className="border-transparent bg-emerald-400/10 text-emerald-400"
                      >
                        {PAYMENT_METHODS.find((m) => m.value === p.methode)
                          ?.label ?? p.methode}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-zinc-400">
                      {p.reference}
                    </TableCell>
                    <TableCell className="text-right font-mono font-medium text-emerald-400">
                      {formatCurrency(p.montant)}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-zinc-500 hover:text-red-400"
                        onClick={() => handleDeletePayment(p.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <PaymentForm
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        invoiceId={Number(id)}
        remainingAmount={remaining}
        onPaymentAdded={load}
      />

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Annuler la facture"
        description={`Annuler la facture ${invoice.numero} ? Le numéro sera conservé (obligation légale). Vous devrez créer un avoir si nécessaire.`}
        confirmLabel="Annuler la facture"
        variant="destructive"
        onConfirm={handleCancel}
      />
    </div>
  );
}

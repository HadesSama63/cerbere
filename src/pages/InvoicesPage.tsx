import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Receipt, Plus, Search } from "lucide-react";
import { useInvoiceStore } from "@/stores/useInvoiceStore";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { INVOICE_STATUS_CONFIG } from "@/lib/constants";
import type { InvoiceStatus } from "@/types";

export function InvoicesPage() {
  const navigate = useNavigate();
  const { invoices, loading, filters, setFilters, fetchInvoices } =
    useInvoiceStore();
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters({ search: search || undefined });
    }, 300);
    return () => clearTimeout(timer);
  }, [search, setFilters]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Factures"
        description="Créez et gérez vos factures"
        action={
          <Button onClick={() => navigate("/invoices/new")}>
            <Plus className="mr-2 h-4 w-4" />
            Nouvelle facture
          </Button>
        }
      />

      {invoices.length === 0 &&
      !loading &&
      !filters.search &&
      !filters.statut ? (
        <EmptyState
          icon={Receipt}
          title="Aucune facture"
          description="Créez votre première facture ou convertissez un devis accepté."
          action={
            <Button onClick={() => navigate("/invoices/new")}>
              <Plus className="mr-2 h-4 w-4" />
              Créer une facture
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher une facture..."
                className="border-zinc-700 bg-zinc-800/50 pl-9"
              />
            </div>
            <Select
              value={filters.statut || "all"}
              onValueChange={(v) =>
                v &&
                setFilters({
                  statut: v === "all" ? "" : (v as InvoiceStatus),
                })
              }
            >
              <SelectTrigger className="w-52 border-zinc-700 bg-zinc-800/50">
                <SelectValue placeholder="Tous les statuts" />
              </SelectTrigger>
              <SelectContent className="border-zinc-700 bg-zinc-800">
                <SelectItem value="all">Tous les statuts</SelectItem>
                {Object.entries(INVOICE_STATUS_CONFIG).map(([key, conf]) => (
                  <SelectItem key={key} value={key}>
                    {conf.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-lg border border-zinc-800 bg-zinc-900/50">
            <Table>
              <TableHeader>
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableHead className="text-zinc-400">Numéro</TableHead>
                  <TableHead className="text-zinc-400">Client</TableHead>
                  <TableHead className="text-zinc-400">Date</TableHead>
                  <TableHead className="text-zinc-400">Échéance</TableHead>
                  <TableHead className="text-right text-zinc-400">
                    Montant TTC
                  </TableHead>
                  <TableHead className="text-right text-zinc-400">
                    Payé
                  </TableHead>
                  <TableHead className="text-zinc-400">Statut</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.map((inv) => (
                  <TableRow
                    key={inv.id}
                    className="cursor-pointer border-zinc-800/50 transition-colors hover:bg-zinc-800/30"
                    onClick={() => navigate(`/invoices/${inv.id}`)}
                  >
                    <TableCell className="font-mono text-sm text-zinc-200">
                      {inv.numero}
                    </TableCell>
                    <TableCell className="text-zinc-300">
                      {inv.client_nom}
                    </TableCell>
                    <TableCell className="text-zinc-400">
                      {formatDate(inv.date_emission)}
                    </TableCell>
                    <TableCell className="text-zinc-400">
                      {formatDate(inv.date_echeance)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-zinc-200">
                      {formatCurrency(inv.total_ttc)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-emerald-400">
                      {inv.montant_paye > 0
                        ? formatCurrency(inv.montant_paye)
                        : "—"}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={inv.statut} type="invoice" />
                    </TableCell>
                  </TableRow>
                ))}
                {invoices.length === 0 && !loading && (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="h-24 text-center text-zinc-500"
                    >
                      Aucune facture trouvée.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </div>
  );
}

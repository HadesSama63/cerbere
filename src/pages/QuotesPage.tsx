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
import { FileText, Plus, Search } from "lucide-react";
import { useQuoteStore } from "@/stores/useQuoteStore";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { QUOTE_STATUS_CONFIG } from "@/lib/constants";
import type { QuoteStatus } from "@/types";

export function QuotesPage() {
  const navigate = useNavigate();
  const { quotes, loading, filters, setFilters, fetchQuotes } = useQuoteStore();
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchQuotes();
  }, [fetchQuotes]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters({ search: search || undefined });
    }, 300);
    return () => clearTimeout(timer);
  }, [search, setFilters]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Devis"
        description="Créez et gérez vos devis"
        action={
          <Button onClick={() => navigate("/quotes/new")}>
            <Plus className="mr-2 h-4 w-4" />
            Nouveau devis
          </Button>
        }
      />

      {quotes.length === 0 && !loading && !filters.search && !filters.statut ? (
        <EmptyState
          icon={FileText}
          title="Aucun devis"
          description="Créez votre premier devis pour commencer."
          action={
            <Button onClick={() => navigate("/quotes/new")}>
              <Plus className="mr-2 h-4 w-4" />
              Créer un devis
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
                placeholder="Rechercher un devis..."
                className="border-zinc-700 bg-zinc-800/50 pl-9"
              />
            </div>
            <Select
              value={filters.statut || "all"}
              onValueChange={(v) =>
                v && setFilters({ statut: v === "all" ? "" : (v as QuoteStatus) })
              }
            >
              <SelectTrigger className="w-44 border-zinc-700 bg-zinc-800/50">
                <SelectValue placeholder="Tous les statuts" />
              </SelectTrigger>
              <SelectContent className="border-zinc-700 bg-zinc-800">
                <SelectItem value="all">Tous les statuts</SelectItem>
                {Object.entries(QUOTE_STATUS_CONFIG).map(([key, conf]) => (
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
                  <TableHead className="text-right text-zinc-400">
                    Montant TTC
                  </TableHead>
                  <TableHead className="text-zinc-400">Statut</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {quotes.map((quote) => (
                  <TableRow
                    key={quote.id}
                    className="cursor-pointer border-zinc-800/50 transition-colors hover:bg-zinc-800/30"
                    onClick={() => navigate(`/quotes/${quote.id}`)}
                  >
                    <TableCell className="font-mono text-sm text-zinc-200">
                      {quote.numero}
                    </TableCell>
                    <TableCell className="text-zinc-300">
                      {quote.client_nom}
                    </TableCell>
                    <TableCell className="text-zinc-400">
                      {formatDate(quote.date_emission)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-zinc-200">
                      {formatCurrency(quote.total_ttc)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={quote.statut} type="quote" />
                    </TableCell>
                  </TableRow>
                ))}
                {quotes.length === 0 && !loading && (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="h-24 text-center text-zinc-500"
                    >
                      Aucun devis trouvé.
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

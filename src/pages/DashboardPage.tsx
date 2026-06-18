import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  Receipt,
  FileText,
  Users,
  TrendingUp,
  AlertCircle,
  Clock,
  Plus,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  getDashboardStats,
  getRecentDocuments,
  type DashboardStats,
  type RecentDocument,
} from "@/services/dashboardService";
import { formatCurrency, formatDate } from "@/lib/formatters";

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  onClick,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
  color: string;
  onClick?: () => void;
}) {
  return (
    <Card
      className={`border-zinc-800 bg-zinc-900 ${onClick ? "cursor-pointer transition-colors hover:bg-zinc-800/80" : ""}`}
      onClick={onClick}
    >
      <CardContent className="flex items-center gap-4 p-6">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${color}`}
        >
          <Icon className="h-6 w-6" />
        </div>
        <div>
          <p className="text-sm text-zinc-400">{label}</p>
          <p className="text-2xl font-semibold tracking-tight text-zinc-50">
            {value}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export function DashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recent, setRecent] = useState<RecentDocument[]>([]);

  useEffect(() => {
    getDashboardStats().then(setStats);
    getRecentDocuments(8).then(setRecent);
  }, []);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Tableau de bord"
        description="Vue d'ensemble de votre activité"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="CA du mois"
          value={stats ? formatCurrency(stats.caMonth) : "—"}
          icon={TrendingUp}
          color="bg-emerald-500/10 text-emerald-400"
        />
        <StatCard
          label="Factures impayées"
          value={stats ? formatCurrency(stats.unpaidTotal) : "—"}
          icon={AlertCircle}
          color="bg-red-500/10 text-red-400"
          onClick={() => navigate("/invoices")}
        />
        <StatCard
          label="Devis en attente"
          value={stats ? String(stats.pendingQuotes) : "—"}
          icon={Clock}
          color="bg-amber-500/10 text-amber-400"
          onClick={() => navigate("/quotes")}
        />
        <StatCard
          label="Clients actifs"
          value={stats ? String(stats.activeClients) : "—"}
          icon={Users}
          color="bg-blue-500/10 text-blue-400"
          onClick={() => navigate("/clients")}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent activity */}
        <Card className="border-zinc-800 bg-zinc-900 lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-zinc-400">
              Activité récente
            </CardTitle>
          </CardHeader>
          <CardContent className="px-0 pb-0">
            {recent.length === 0 ? (
              <p className="px-6 pb-6 text-sm text-zinc-500">
                Aucune activité récente.
              </p>
            ) : (
              <div className="divide-y divide-zinc-800/50">
                {recent.map((doc) => (
                  <button
                    key={`${doc.type}-${doc.id}`}
                    className="flex w-full items-center gap-4 px-6 py-3 text-left transition-colors hover:bg-zinc-800/30"
                    onClick={() =>
                      navigate(
                        doc.type === "devis"
                          ? `/quotes/${doc.id}`
                          : `/invoices/${doc.id}`,
                      )
                    }
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        doc.type === "devis"
                          ? "bg-blue-500/10 text-blue-400"
                          : "bg-violet-500/10 text-violet-400"
                      }`}
                    >
                      {doc.type === "devis" ? (
                        <FileText className="h-4 w-4" />
                      ) : (
                        <Receipt className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-zinc-300">
                          {doc.numero}
                        </span>
                        <StatusBadge
                          status={doc.statut as never}
                          type={doc.type === "devis" ? "quote" : "invoice"}
                        />
                      </div>
                      <p className="truncate text-xs text-zinc-500">
                        {doc.client_nom}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-sm text-zinc-200">
                        {formatCurrency(doc.total_ttc)}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {formatDate(doc.date)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick actions */}
        <Card className="border-zinc-800 bg-zinc-900">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-zinc-400">
              Actions rapides
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button
              className="w-full justify-start"
              onClick={() => navigate("/quotes/new")}
            >
              <Plus className="mr-2 h-4 w-4" />
              Nouveau devis
            </Button>
            <Button
              className="w-full justify-start"
              onClick={() => navigate("/invoices/new")}
            >
              <Plus className="mr-2 h-4 w-4" />
              Nouvelle facture
            </Button>
            <Button
              variant="secondary"
              className="w-full justify-start"
              onClick={() => navigate("/clients/new")}
            >
              <Users className="mr-2 h-4 w-4" />
              Nouveau client
            </Button>
            {stats && stats.overdueCount > 0 && (
              <Button
                variant="outline"
                className="w-full justify-start border-red-500/30 text-red-400 hover:bg-red-500/10 hover:text-red-300"
                onClick={() => navigate("/invoices")}
              >
                <AlertCircle className="mr-2 h-4 w-4" />
                {stats.overdueCount} facture{stats.overdueCount > 1 ? "s" : ""}{" "}
                en retard
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

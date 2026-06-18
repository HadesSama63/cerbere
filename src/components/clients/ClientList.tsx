import { useEffect, useState } from "react";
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
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Search, MoreHorizontal, Pencil, Trash2, Eye } from "lucide-react";
import { useClientStore } from "@/stores/useClientStore";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import type { Client } from "@/types";

interface ClientListProps {
  onEdit: (client: Client) => void;
  onView: (client: Client) => void;
  onDelete: (client: Client) => void;
}

export function ClientList({ onEdit, onView, onDelete }: ClientListProps) {
  const { clients, loading, filters, setFilters, fetchClients } =
    useClientStore();
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters({ search: search || undefined });
    }, 300);
    return () => clearTimeout(timer);
  }, [search, setFilters]);

  function getDisplayName(client: Client): string {
    if (client.type_client === "professionnel" && client.raison_sociale) {
      return client.raison_sociale;
    }
    return `${client.prenom} ${client.nom}`.trim();
  }

  if (loading && clients.length === 0) {
    return <LoadingSpinner text="Chargement des clients..." />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un client..."
            className="border-zinc-700 bg-zinc-800/50 pl-9"
          />
        </div>
        <Select
          value={filters.type_client || "all"}
          onValueChange={(v) =>
            setFilters({
              type_client: v === "all" ? "" : (v as "particulier" | "professionnel"),
            })
          }
        >
          <SelectTrigger className="w-48 border-zinc-700 bg-zinc-800/50">
            <SelectValue placeholder="Tous les types" />
          </SelectTrigger>
          <SelectContent className="border-zinc-700 bg-zinc-800">
            <SelectItem value="all">Tous les types</SelectItem>
            <SelectItem value="particulier">Particuliers</SelectItem>
            <SelectItem value="professionnel">Professionnels</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-lg border border-zinc-800 bg-zinc-900/50">
        <Table>
          <TableHeader>
            <TableRow className="border-zinc-800 hover:bg-transparent">
              <TableHead className="text-zinc-400">Nom</TableHead>
              <TableHead className="text-zinc-400">Type</TableHead>
              <TableHead className="text-zinc-400">Email</TableHead>
              <TableHead className="text-zinc-400">Téléphone</TableHead>
              <TableHead className="text-zinc-400">Ville</TableHead>
              <TableHead className="w-12 text-zinc-400" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {clients.map((client) => (
              <TableRow
                key={client.id}
                className="cursor-pointer border-zinc-800/50 transition-colors hover:bg-zinc-800/30"
                onClick={() => onView(client)}
              >
                <TableCell className="font-medium text-zinc-200">
                  {getDisplayName(client)}
                  {client.type_client === "professionnel" &&
                    client.nom && (
                      <span className="ml-2 text-xs text-zinc-500">
                        {client.prenom} {client.nom}
                      </span>
                    )}
                </TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={
                      client.type_client === "professionnel"
                        ? "border-transparent bg-violet-400/10 text-violet-400"
                        : "border-transparent bg-blue-400/10 text-blue-400"
                    }
                  >
                    {client.type_client === "professionnel"
                      ? "Pro"
                      : "Particulier"}
                  </Badge>
                </TableCell>
                <TableCell className="text-zinc-400">{client.email}</TableCell>
                <TableCell className="text-zinc-400">
                  {client.telephone}
                </TableCell>
                <TableCell className="text-zinc-400">
                  {client.adresse_ville}
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      className="border-zinc-700 bg-zinc-800"
                    >
                      <DropdownMenuItem onClick={() => onView(client)}>
                        <Eye className="mr-2 h-4 w-4" />
                        Voir
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onEdit(client)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Modifier
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-red-400 focus:text-red-400"
                        onClick={() => onDelete(client)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Supprimer
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {clients.length === 0 && !loading && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="h-24 text-center text-zinc-500"
                >
                  Aucun client trouvé.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

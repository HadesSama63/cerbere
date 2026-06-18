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
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  MoreHorizontal,
  Pencil,
  Trash2,
  EyeOff,
  Eye,
} from "lucide-react";
import { useProductStore } from "@/stores/useProductStore";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { formatCurrency } from "@/lib/formatters";
import type { Product } from "@/types";

interface ProductListProps {
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}

export function ProductList({ onEdit, onDelete }: ProductListProps) {
  const { products, loading, filters, setFilters, fetchProducts, toggleActive } =
    useProductStore();
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters({ search: search || undefined });
    }, 300);
    return () => clearTimeout(timer);
  }, [search, setFilters]);

  if (loading && products.length === 0) {
    return <LoadingSpinner text="Chargement des produits..." />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un produit ou service..."
            className="border-zinc-700 bg-zinc-800/50 pl-9"
          />
        </div>
        <Select
          value={filters.type_produit || "all"}
          onValueChange={(v) =>
            setFilters({
              type_produit: v === "all" ? "" : (v as "produit" | "service"),
            })
          }
        >
          <SelectTrigger className="w-44 border-zinc-700 bg-zinc-800/50">
            <SelectValue placeholder="Tous" />
          </SelectTrigger>
          <SelectContent className="border-zinc-700 bg-zinc-800">
            <SelectItem value="all">Tous</SelectItem>
            <SelectItem value="produit">Produits</SelectItem>
            <SelectItem value="service">Services</SelectItem>
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="sm"
          className="border-zinc-700 text-xs"
          onClick={() =>
            setFilters({
              is_active: filters.is_active === undefined ? true : undefined,
            })
          }
        >
          {filters.is_active === undefined ? (
            <Eye className="mr-1.5 h-3.5 w-3.5" />
          ) : (
            <EyeOff className="mr-1.5 h-3.5 w-3.5" />
          )}
          {filters.is_active === undefined ? "Tous" : "Actifs"}
        </Button>
      </div>

      <div className="rounded-lg border border-zinc-800 bg-zinc-900/50">
        <Table>
          <TableHeader>
            <TableRow className="border-zinc-800 hover:bg-transparent">
              <TableHead className="text-zinc-400">Référence</TableHead>
              <TableHead className="text-zinc-400">Nom</TableHead>
              <TableHead className="text-zinc-400">Type</TableHead>
              <TableHead className="text-right text-zinc-400">
                Prix HT
              </TableHead>
              <TableHead className="text-zinc-400">TVA</TableHead>
              <TableHead className="text-zinc-400">Unité</TableHead>
              <TableHead className="w-12 text-zinc-400" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => (
              <TableRow
                key={product.id}
                className="border-zinc-800/50 transition-colors hover:bg-zinc-800/30"
              >
                <TableCell className="font-mono text-xs text-zinc-400">
                  {product.reference}
                </TableCell>
                <TableCell>
                  <span className="font-medium text-zinc-200">
                    {product.nom}
                  </span>
                  {!product.is_active && (
                    <Badge
                      variant="outline"
                      className="ml-2 border-transparent bg-zinc-500/10 text-xs text-zinc-500"
                    >
                      Inactif
                    </Badge>
                  )}
                </TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={
                      product.type_produit === "service"
                        ? "border-transparent bg-blue-400/10 text-blue-400"
                        : "border-transparent bg-amber-400/10 text-amber-400"
                    }
                  >
                    {product.type_produit === "service"
                      ? "Service"
                      : "Produit"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right font-mono text-zinc-200">
                  {formatCurrency(product.prix_unitaire_ht)}
                </TableCell>
                <TableCell className="text-zinc-400">
                  {product.taux_tva} %
                </TableCell>
                <TableCell className="text-zinc-400">{product.unite}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      className="border-zinc-700 bg-zinc-800"
                    >
                      <DropdownMenuItem onClick={() => onEdit(product)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Modifier
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => toggleActive(product.id)}
                      >
                        {product.is_active ? (
                          <>
                            <EyeOff className="mr-2 h-4 w-4" />
                            Désactiver
                          </>
                        ) : (
                          <>
                            <Eye className="mr-2 h-4 w-4" />
                            Activer
                          </>
                        )}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="bg-zinc-700" />
                      <DropdownMenuItem
                        className="text-red-400 focus:text-red-400"
                        onClick={() => onDelete(product)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Supprimer
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {products.length === 0 && !loading && (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="h-24 text-center text-zinc-500"
                >
                  Aucun produit trouvé.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

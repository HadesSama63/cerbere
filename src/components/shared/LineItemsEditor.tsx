import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, GripVertical } from "lucide-react";
import { TVA_RATES, UNITES } from "@/lib/constants";
import { calculateLineItem } from "@/lib/calculations";
import { formatCurrency } from "@/lib/formatters";
import { getProducts } from "@/services/productService";
import type { Product, TvaRate, Unite, DiscountType } from "@/types";

export interface LineItem {
  product_id: number | null;
  reference: string;
  designation: string;
  description: string;
  quantite: number;
  unite: Unite;
  prix_unitaire_ht: number;
  taux_tva: TvaRate;
  remise_type: DiscountType | null;
  remise_valeur: number;
  total_ht: number;
  total_tva: number;
  total_ttc: number;
}

const EMPTY_LINE: LineItem = {
  product_id: null,
  reference: "",
  designation: "",
  description: "",
  quantite: 1,
  unite: "unité",
  prix_unitaire_ht: 0,
  taux_tva: 20,
  remise_type: null,
  remise_valeur: 0,
  total_ht: 0,
  total_tva: 0,
  total_ttc: 0,
};

interface LineItemsEditorProps {
  items: LineItem[];
  onChange: (items: LineItem[]) => void;
  tvaApplicable: boolean;
}

export function LineItemsEditor({
  items,
  onChange,
  tvaApplicable,
}: LineItemsEditorProps) {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    getProducts({ is_active: true }).then(setProducts);
  }, []);

  function recalcLine(line: LineItem): LineItem {
    const effectiveTva = tvaApplicable ? line.taux_tva : (0 as TvaRate);
    const calc = calculateLineItem(
      line.quantite,
      line.prix_unitaire_ht,
      effectiveTva,
      line.remise_type,
      line.remise_valeur,
    );
    return {
      ...line,
      taux_tva: effectiveTva,
      total_ht: calc.totalHt,
      total_tva: calc.totalTva,
      total_ttc: calc.totalTtc,
    };
  }

  function updateLine(index: number, updates: Partial<LineItem>) {
    const updated = items.map((item, i) => {
      if (i !== index) return item;
      const merged = { ...item, ...updates };
      return recalcLine(merged);
    });
    onChange(updated);
  }

  function addLine() {
    onChange([...items, recalcLine({ ...EMPTY_LINE })]);
  }

  function removeLine(index: number) {
    onChange(items.filter((_, i) => i !== index));
  }

  function selectProduct(index: number, productId: string) {
    const product = products.find((p) => p.id === Number(productId));
    if (!product) return;
    updateLine(index, {
      product_id: product.id,
      reference: product.reference,
      designation: product.nom,
      description: product.description,
      prix_unitaire_ht: product.prix_unitaire_ht,
      taux_tva: tvaApplicable ? product.taux_tva : (0 as TvaRate),
      unite: product.unite,
    });
  }

  const totalHt = items.reduce((s, i) => s + i.total_ht, 0);
  const totalTva = items.reduce((s, i) => s + i.total_tva, 0);
  const totalTtc = items.reduce((s, i) => s + i.total_ttc, 0);

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        {items.map((item, index) => (
          <div
            key={index}
            className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4"
          >
            <div className="mb-3 flex items-start gap-2">
              <GripVertical className="mt-2.5 h-4 w-4 shrink-0 text-zinc-600" />

              <div className="min-w-0 flex-1 space-y-3">
                {/* Row 1: Product select + designation */}
                <div className="flex gap-3">
                  <Select
                    value={item.product_id ? String(item.product_id) : ""}
                    onValueChange={(v) => v && selectProduct(index, v)}
                  >
                    <SelectTrigger className="w-48 shrink-0 border-zinc-700 bg-zinc-800/50 text-xs">
                      <SelectValue placeholder="Produit..." />
                    </SelectTrigger>
                    <SelectContent className="border-zinc-700 bg-zinc-800">
                      {products.map((p) => (
                        <SelectItem key={p.id} value={String(p.id)}>
                          {p.reference} — {p.nom}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    value={item.designation}
                    onChange={(e) =>
                      updateLine(index, { designation: e.target.value })
                    }
                    placeholder="Désignation *"
                    className="flex-1 border-zinc-700 bg-zinc-800/50 text-sm"
                  />
                </div>

                {/* Row 2: Qty, Unit, Price, TVA, Total */}
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={item.quantite || ""}
                    onChange={(e) =>
                      updateLine(index, {
                        quantite: parseFloat(e.target.value) || 0,
                      })
                    }
                    placeholder="Qté"
                    className="w-20 border-zinc-700 bg-zinc-800/50 text-center font-mono text-sm"
                  />
                  <Select
                    value={item.unite}
                    onValueChange={(v) =>
                      v && updateLine(index, { unite: v as Unite })
                    }
                  >
                    <SelectTrigger className="w-28 border-zinc-700 bg-zinc-800/50 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="border-zinc-700 bg-zinc-800">
                      {UNITES.map((u) => (
                        <SelectItem key={u.value} value={u.value}>
                          {u.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="relative">
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={item.prix_unitaire_ht || ""}
                      onChange={(e) =>
                        updateLine(index, {
                          prix_unitaire_ht: parseFloat(e.target.value) || 0,
                        })
                      }
                      placeholder="Prix HT"
                      className="w-28 border-zinc-700 bg-zinc-800/50 pr-7 text-right font-mono text-sm"
                    />
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-zinc-500">
                      €
                    </span>
                  </div>
                  {tvaApplicable && (
                    <Select
                      value={String(item.taux_tva)}
                      onValueChange={(v) =>
                        v &&
                        updateLine(index, {
                          taux_tva: parseFloat(v) as TvaRate,
                        })
                      }
                    >
                      <SelectTrigger className="w-24 border-zinc-700 bg-zinc-800/50 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="border-zinc-700 bg-zinc-800">
                        {TVA_RATES.map((t) => (
                          <SelectItem key={t.value} value={String(t.value)}>
                            {t.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                  <div className="w-28 shrink-0 text-right font-mono text-sm text-zinc-200">
                    {formatCurrency(item.total_ht)}
                  </div>
                </div>
              </div>

              <Button
                variant="ghost"
                size="icon"
                className="mt-1 h-8 w-8 shrink-0 text-zinc-500 hover:text-red-400"
                onClick={() => removeLine(index)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Button
        variant="outline"
        size="sm"
        className="border-dashed border-zinc-700"
        onClick={addLine}
      >
        <Plus className="mr-1.5 h-4 w-4" />
        Ajouter une ligne
      </Button>

      {/* Totals */}
      <div className="ml-auto w-64 space-y-1 rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
        <div className="flex justify-between text-sm">
          <span className="text-zinc-400">Total HT</span>
          <span className="font-mono text-zinc-200">
            {formatCurrency(totalHt)}
          </span>
        </div>
        {tvaApplicable && (
          <div className="flex justify-between text-sm">
            <span className="text-zinc-400">TVA</span>
            <span className="font-mono text-zinc-200">
              {formatCurrency(totalTva)}
            </span>
          </div>
        )}
        <div className="flex justify-between border-t border-zinc-800 pt-1 text-base font-semibold">
          <span className="text-zinc-300">Total TTC</span>
          <span className="font-mono text-zinc-50">
            {formatCurrency(totalTtc)}
          </span>
        </div>
      </div>
    </div>
  );
}

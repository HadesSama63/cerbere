import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { PRODUCT_TYPES, TVA_RATES, UNITES } from "@/lib/constants";
import type { Product, ProductFormData, ProductType, TvaRate, Unite } from "@/types";

interface ProductFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product | null;
  onSubmit: (data: ProductFormData) => Promise<void>;
}

const EMPTY_FORM: ProductFormData = {
  reference: "",
  nom: "",
  description: "",
  type_produit: "service",
  prix_unitaire_ht: 0,
  taux_tva: 20,
  unite: "unité",
};

export function ProductForm({
  open,
  onOpenChange,
  product,
  onSubmit,
}: ProductFormProps) {
  const [form, setForm] = useState<ProductFormData>(
    product
      ? {
          reference: product.reference,
          nom: product.nom,
          description: product.description,
          type_produit: product.type_produit,
          prix_unitaire_ht: product.prix_unitaire_ht,
          taux_tva: product.taux_tva,
          unite: product.unite,
        }
      : EMPTY_FORM,
  );
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function update(field: keyof ProductFormData, value: unknown) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function validate(): boolean {
    const errs: Record<string, string> = {};
    if (!form.nom.trim()) errs.nom = "Requis";
    if (form.prix_unitaire_ht < 0) errs.prix_unitaire_ht = "Doit être positif";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) return;
    setSaving(true);
    try {
      await onSubmit(form);
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-zinc-800 bg-zinc-900 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {product ? "Modifier le produit" : "Nouveau produit / service"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Type</Label>
              <Select
                value={form.type_produit}
                onValueChange={(v) =>
                  update("type_produit", v as ProductType)
                }
              >
                <SelectTrigger className="mt-1.5 border-zinc-700 bg-zinc-800/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-zinc-700 bg-zinc-800">
                  {PRODUCT_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Référence</Label>
              <Input
                value={form.reference}
                onChange={(e) => update("reference", e.target.value)}
                placeholder="Auto-générée si vide"
                className="mt-1.5 border-zinc-700 bg-zinc-800/50 font-mono"
              />
            </div>
          </div>

          <div>
            <Label>Nom *</Label>
            <Input
              value={form.nom}
              onChange={(e) => update("nom", e.target.value)}
              placeholder="Nom du produit ou service"
              className="mt-1.5 border-zinc-700 bg-zinc-800/50"
            />
            {errors.nom && (
              <p className="mt-1 text-xs text-red-400">{errors.nom}</p>
            )}
          </div>

          <div>
            <Label>Description</Label>
            <Textarea
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder="Description détaillée..."
              rows={2}
              className="mt-1.5 border-zinc-700 bg-zinc-800/50"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label>Prix unitaire HT (€) *</Label>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={form.prix_unitaire_ht || ""}
                onChange={(e) =>
                  update(
                    "prix_unitaire_ht",
                    parseFloat(e.target.value) || 0,
                  )
                }
                placeholder="0,00"
                className="mt-1.5 border-zinc-700 bg-zinc-800/50 font-mono"
              />
              {errors.prix_unitaire_ht && (
                <p className="mt-1 text-xs text-red-400">
                  {errors.prix_unitaire_ht}
                </p>
              )}
            </div>
            <div>
              <Label>Taux TVA</Label>
              <Select
                value={String(form.taux_tva)}
                onValueChange={(v) =>
                  v != null && update("taux_tva", parseFloat(v) as TvaRate)
                }
              >
                <SelectTrigger className="mt-1.5 border-zinc-700 bg-zinc-800/50">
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
            </div>
            <div>
              <Label>Unité</Label>
              <Select
                value={form.unite}
                onValueChange={(v) => update("unite", v as Unite)}
              >
                <SelectTrigger className="mt-1.5 border-zinc-700 bg-zinc-800/50">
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
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            className="border-zinc-700"
            onClick={() => onOpenChange(false)}
          >
            Annuler
          </Button>
          <Button onClick={handleSubmit} disabled={saving}>
            {saving
              ? "Enregistrement..."
              : product
                ? "Modifier"
                : "Créer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

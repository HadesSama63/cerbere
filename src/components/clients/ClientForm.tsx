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
import { CLIENT_TYPES } from "@/lib/constants";
import type { Client, ClientFormData, ClientType } from "@/types";

interface ClientFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  client?: Client | null;
  onSubmit: (data: ClientFormData) => Promise<void>;
}

const EMPTY_FORM: ClientFormData = {
  type_client: "particulier",
  raison_sociale: "",
  siren: "",
  siret: "",
  tva_numero: "",
  prenom: "",
  nom: "",
  adresse_rue: "",
  adresse_code_postal: "",
  adresse_ville: "",
  telephone: "",
  email: "",
  notes: "",
};

export function ClientForm({
  open,
  onOpenChange,
  client,
  onSubmit,
}: ClientFormProps) {
  const [form, setForm] = useState<ClientFormData>(
    client
      ? {
          type_client: client.type_client,
          raison_sociale: client.raison_sociale,
          siren: client.siren,
          siret: client.siret,
          tva_numero: client.tva_numero,
          prenom: client.prenom,
          nom: client.nom,
          adresse_rue: client.adresse_rue,
          adresse_code_postal: client.adresse_code_postal,
          adresse_ville: client.adresse_ville,
          telephone: client.telephone,
          email: client.email,
          notes: client.notes,
        }
      : EMPTY_FORM,
  );
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function update(field: keyof ClientFormData, value: unknown) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function validate(): boolean {
    const errs: Record<string, string> = {};
    if (form.type_client === "professionnel" && !form.raison_sociale.trim()) {
      errs.raison_sociale = "Requis pour un professionnel";
    }
    if (form.type_client === "particulier") {
      if (!form.nom.trim()) errs.nom = "Requis";
      if (!form.prenom.trim()) errs.prenom = "Requis";
    }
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

  const isPro = form.type_client === "professionnel";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto border-zinc-800 bg-zinc-900 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {client ? "Modifier le client" : "Nouveau client"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div>
            <Label>Type de client</Label>
            <Select
              value={form.type_client}
              onValueChange={(v) => update("type_client", v as ClientType)}
            >
              <SelectTrigger className="mt-1.5 border-zinc-700 bg-zinc-800/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-zinc-700 bg-zinc-800">
                {CLIENT_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isPro && (
            <>
              <div>
                <Label>Raison sociale *</Label>
                <Input
                  value={form.raison_sociale}
                  onChange={(e) => update("raison_sociale", e.target.value)}
                  placeholder="Nom de l'entreprise"
                  className="mt-1.5 border-zinc-700 bg-zinc-800/50"
                />
                {errors.raison_sociale && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.raison_sociale}
                  </p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>SIREN</Label>
                  <Input
                    value={form.siren}
                    onChange={(e) => update("siren", e.target.value)}
                    placeholder="123 456 789"
                    className="mt-1.5 border-zinc-700 bg-zinc-800/50"
                  />
                </div>
                <div>
                  <Label>SIRET</Label>
                  <Input
                    value={form.siret}
                    onChange={(e) => update("siret", e.target.value)}
                    placeholder="123 456 789 00001"
                    className="mt-1.5 border-zinc-700 bg-zinc-800/50"
                  />
                </div>
              </div>
              <div>
                <Label>N° TVA intracommunautaire</Label>
                <Input
                  value={form.tva_numero}
                  onChange={(e) => update("tva_numero", e.target.value)}
                  placeholder="FR 12 123456789"
                  className="mt-1.5 border-zinc-700 bg-zinc-800/50"
                />
              </div>
            </>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>{isPro ? "Prénom du contact" : "Prénom *"}</Label>
              <Input
                value={form.prenom}
                onChange={(e) => update("prenom", e.target.value)}
                placeholder="Jean"
                className="mt-1.5 border-zinc-700 bg-zinc-800/50"
              />
              {errors.prenom && (
                <p className="mt-1 text-xs text-red-400">{errors.prenom}</p>
              )}
            </div>
            <div>
              <Label>{isPro ? "Nom du contact" : "Nom *"}</Label>
              <Input
                value={form.nom}
                onChange={(e) => update("nom", e.target.value)}
                placeholder="Dupont"
                className="mt-1.5 border-zinc-700 bg-zinc-800/50"
              />
              {errors.nom && (
                <p className="mt-1 text-xs text-red-400">{errors.nom}</p>
              )}
            </div>
          </div>

          <div>
            <Label>Adresse</Label>
            <Input
              value={form.adresse_rue}
              onChange={(e) => update("adresse_rue", e.target.value)}
              placeholder="12 rue de la Paix"
              className="mt-1.5 border-zinc-700 bg-zinc-800/50"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Code postal</Label>
              <Input
                value={form.adresse_code_postal}
                onChange={(e) => update("adresse_code_postal", e.target.value)}
                placeholder="75001"
                maxLength={5}
                className="mt-1.5 border-zinc-700 bg-zinc-800/50"
              />
            </div>
            <div>
              <Label>Ville</Label>
              <Input
                value={form.adresse_ville}
                onChange={(e) => update("adresse_ville", e.target.value)}
                placeholder="Paris"
                className="mt-1.5 border-zinc-700 bg-zinc-800/50"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Téléphone</Label>
              <Input
                value={form.telephone}
                onChange={(e) => update("telephone", e.target.value)}
                placeholder="06 12 34 56 78"
                className="mt-1.5 border-zinc-700 bg-zinc-800/50"
              />
            </div>
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                placeholder="contact@exemple.fr"
                className="mt-1.5 border-zinc-700 bg-zinc-800/50"
              />
            </div>
          </div>

          <div>
            <Label>Notes</Label>
            <Textarea
              value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
              placeholder="Notes internes..."
              rows={3}
              className="mt-1.5 border-zinc-700 bg-zinc-800/50"
            />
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
              : client
                ? "Modifier"
                : "Créer le client"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

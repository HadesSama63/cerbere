import { useEffect, useState } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Building2, CreditCard, FileText, Save, Cloud, CheckCircle, AlertCircle, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { FORMES_JURIDIQUES } from "@/lib/constants";
import { getCompany, saveCompany } from "@/services/companyService";
import { getSetting, setSetting } from "@/services/settingsService";
import { testAbbyConnection } from "@/services/abbyService";
import type { Company, CompanyFormData, FormeJuridique } from "@/types";

export function SettingsPage() {
  const [, setCompany] = useState<Company | null>(null);
  const [form, setForm] = useState<CompanyFormData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [abbyApiKey, setAbbyApiKey] = useState("");
  const [abbyShowKey, setAbbyShowKey] = useState(false);
  const [abbyStatus, setAbbyStatus] = useState<"idle" | "testing" | "ok" | "error">("idle");
  const [abbyError, setAbbyError] = useState("");

  useEffect(() => {
    getCompany().then((c) => {
      setCompany(c);
      if (c) {
        const { id: _id, created_at: _ca, updated_at: _ua, ...rest } = c;
        setForm(rest);
      }
      setLoading(false);
    });
    getSetting("abby_api_key").then((key) => {
      if (key) setAbbyApiKey(key);
    });
  }, []);

  function update(field: keyof CompanyFormData, value: unknown) {
    if (!form) return;
    setForm({ ...form, [field]: value });
    setSaved(false);
  }

  async function handleSave() {
    if (!form) return;
    setSaving(true);
    try {
      await saveCompany(form);
      await setSetting("abby_api_key", abbyApiKey);
      setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  async function handleTestAbby() {
    if (!abbyApiKey.trim()) return;
    setAbbyStatus("testing");
    setAbbyError("");
    try {
      await testAbbyConnection(abbyApiKey);
      setAbbyStatus("ok");
    } catch (e) {
      setAbbyStatus("error");
      setAbbyError(e instanceof Error ? e.message : String(e));
    }
  }

  if (loading) return <LoadingSpinner text="Chargement..." />;
  if (!form) return null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Paramètres"
        description="Configurez votre entreprise et l'application"
        action={
          <Button onClick={handleSave} disabled={saving}>
            <Save className="mr-2 h-4 w-4" />
            {saving ? "Enregistrement..." : saved ? "Enregistré !" : "Enregistrer"}
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Identity */}
        <Card className="border-zinc-800 bg-zinc-900">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-zinc-400">
              <Building2 className="h-4 w-4" />
              Identité de l'entreprise
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Prénom</Label>
                <Input
                  value={form.prenom}
                  onChange={(e) => update("prenom", e.target.value)}
                  className="mt-1 border-zinc-700 bg-zinc-800/50"
                />
              </div>
              <div>
                <Label className="text-xs">Nom</Label>
                <Input
                  value={form.nom}
                  onChange={(e) => update("nom", e.target.value)}
                  className="mt-1 border-zinc-700 bg-zinc-800/50"
                />
              </div>
            </div>
            <div>
              <Label className="text-xs">Dénomination</Label>
              <Input
                value={form.denomination}
                onChange={(e) => update("denomination", e.target.value)}
                className="mt-1 border-zinc-700 bg-zinc-800/50"
              />
            </div>
            <div>
              <Label className="text-xs">Forme juridique</Label>
              <Select
                value={form.forme_juridique}
                onValueChange={(v) => v && update("forme_juridique", v as FormeJuridique)}
              >
                <SelectTrigger className="mt-1 border-zinc-700 bg-zinc-800/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-zinc-700 bg-zinc-800">
                  {FORMES_JURIDIQUES.map((fj) => (
                    <SelectItem key={fj.value} value={fj.value}>
                      {fj.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">SIREN</Label>
                <Input
                  value={form.siren}
                  onChange={(e) => update("siren", e.target.value)}
                  className="mt-1 border-zinc-700 bg-zinc-800/50 font-mono"
                />
              </div>
              <div>
                <Label className="text-xs">SIRET</Label>
                <Input
                  value={form.siret}
                  onChange={(e) => update("siret", e.target.value)}
                  className="mt-1 border-zinc-700 bg-zinc-800/50 font-mono"
                />
              </div>
            </div>
            <div>
              <Label className="text-xs">Adresse</Label>
              <Input
                value={form.adresse_rue}
                onChange={(e) => update("adresse_rue", e.target.value)}
                className="mt-1 border-zinc-700 bg-zinc-800/50"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Code postal</Label>
                <Input
                  value={form.adresse_code_postal}
                  onChange={(e) => update("adresse_code_postal", e.target.value)}
                  className="mt-1 border-zinc-700 bg-zinc-800/50"
                />
              </div>
              <div>
                <Label className="text-xs">Ville</Label>
                <Input
                  value={form.adresse_ville}
                  onChange={(e) => update("adresse_ville", e.target.value)}
                  className="mt-1 border-zinc-700 bg-zinc-800/50"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Téléphone</Label>
                <Input
                  value={form.telephone}
                  onChange={(e) => update("telephone", e.target.value)}
                  className="mt-1 border-zinc-700 bg-zinc-800/50"
                />
              </div>
              <div>
                <Label className="text-xs">Email</Label>
                <Input
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  className="mt-1 border-zinc-700 bg-zinc-800/50"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Fiscal + Bank */}
        <div className="space-y-6">
          <Card className="border-zinc-800 bg-zinc-900">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-medium text-zinc-400">
                <FileText className="h-4 w-4" />
                Fiscalité
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label className="text-xs">Régime TVA</Label>
                <div className="mt-1.5 flex gap-2">
                  <button
                    type="button"
                    onClick={() => update("tva_applicable", false)}
                    className={cn(
                      "flex-1 rounded-lg border px-3 py-2 text-xs transition-all",
                      !form.tva_applicable
                        ? "border-blue-500/50 bg-blue-500/10 text-blue-300"
                        : "border-zinc-700 text-zinc-400 hover:border-zinc-600",
                    )}
                  >
                    Franchise en base
                  </button>
                  <button
                    type="button"
                    onClick={() => update("tva_applicable", true)}
                    className={cn(
                      "flex-1 rounded-lg border px-3 py-2 text-xs transition-all",
                      form.tva_applicable
                        ? "border-blue-500/50 bg-blue-500/10 text-blue-300"
                        : "border-zinc-700 text-zinc-400 hover:border-zinc-600",
                    )}
                  >
                    Assujetti TVA
                  </button>
                </div>
              </div>
              {form.tva_applicable && (
                <div>
                  <Label className="text-xs">N° TVA intracommunautaire</Label>
                  <Input
                    value={form.tva_numero}
                    onChange={(e) => update("tva_numero", e.target.value)}
                    className="mt-1 border-zinc-700 bg-zinc-800/50 font-mono"
                  />
                </div>
              )}
              <div>
                <Label className="text-xs">
                  Délai de paiement par défaut (jours)
                </Label>
                <Input
                  type="number"
                  value={form.delai_paiement_jours}
                  onChange={(e) =>
                    update("delai_paiement_jours", parseInt(e.target.value) || 30)
                  }
                  className="mt-1 w-24 border-zinc-700 bg-zinc-800/50"
                />
              </div>
              <div>
                <Label className="text-xs">Conditions d'escompte</Label>
                <Input
                  value={form.conditions_escompte}
                  onChange={(e) => update("conditions_escompte", e.target.value)}
                  className="mt-1 border-zinc-700 bg-zinc-800/50"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-zinc-800 bg-zinc-900">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-medium text-zinc-400">
                <CreditCard className="h-4 w-4" />
                Coordonnées bancaires
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label className="text-xs">IBAN</Label>
                <Input
                  value={form.iban}
                  onChange={(e) => update("iban", e.target.value)}
                  className="mt-1 border-zinc-700 bg-zinc-800/50 font-mono"
                />
              </div>
              <div>
                <Label className="text-xs">BIC</Label>
                <Input
                  value={form.bic}
                  onChange={(e) => update("bic", e.target.value)}
                  className="mt-1 border-zinc-700 bg-zinc-800/50 font-mono"
                />
              </div>
              <div>
                <Label className="text-xs">Banque</Label>
                <Input
                  value={form.banque_nom}
                  onChange={(e) => update("banque_nom", e.target.value)}
                  className="mt-1 border-zinc-700 bg-zinc-800/50"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-zinc-800 bg-zinc-900">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-medium text-zinc-400">
                <Cloud className="h-4 w-4" />
                Intégration Abby
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs text-zinc-500">
                Connectez votre compte Abby pour synchroniser automatiquement vos clients, devis et factures.
              </p>
              <div>
                <Label className="text-xs">Clé API</Label>
                <div className="mt-1 flex gap-2">
                  <div className="relative flex-1">
                    <Input
                      type={abbyShowKey ? "text" : "password"}
                      value={abbyApiKey}
                      onChange={(e) => {
                        setAbbyApiKey(e.target.value);
                        setAbbyStatus("idle");
                        setSaved(false);
                      }}
                      placeholder="Votre clé API Abby"
                      className="border-zinc-700 bg-zinc-800/50 pr-10 font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setAbbyShowKey(!abbyShowKey)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                    >
                      {abbyShowKey ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-zinc-700 text-xs"
                    onClick={handleTestAbby}
                    disabled={!abbyApiKey.trim() || abbyStatus === "testing"}
                  >
                    {abbyStatus === "testing" ? "Test..." : "Tester"}
                  </Button>
                </div>
              </div>
              {abbyStatus === "ok" && (
                <div className="flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2 text-xs text-emerald-400">
                  <CheckCircle className="h-4 w-4" />
                  Connexion réussie
                </div>
              )}
              {abbyStatus === "error" && (
                <div className="flex items-center gap-2 rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-400">
                  <AlertCircle className="h-4 w-4" />
                  {abbyError || "Connexion échouée"}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

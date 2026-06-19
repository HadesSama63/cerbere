import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, ChevronRight, ChevronLeft, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { FORMES_JURIDIQUES } from "@/lib/constants";
import { saveCompany } from "@/services/companyService";
import { setSetting } from "@/services/settingsService";
import type { CompanyFormData, FormeJuridique } from "@/types";

const STEPS = [
  { id: 0, label: "Identité" },
  { id: 1, label: "Adresse" },
  { id: 2, label: "Fiscalité" },
  { id: 3, label: "Banque" },
  { id: 4, label: "Récapitulatif" },
];

const DEFAULT_FORM: CompanyFormData = {
  prenom: "",
  nom: "",
  denomination: "",
  forme_juridique: "EI",
  siren: "",
  siret: "",
  adresse_rue: "",
  adresse_code_postal: "",
  adresse_ville: "",
  telephone: "",
  email: "",
  site_web: "",
  tva_numero: "",
  tva_applicable: false,
  iban: "",
  bic: "",
  banque_nom: "",
  logo_path: "",
  membre_association_agreee: false,
  conditions_escompte: "Pas d'escompte pour paiement anticipé",
  taux_penalites_retard: 0,
  delai_paiement_jours: 30,
};

export function SetupPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<CompanyFormData>(DEFAULT_FORM);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [globalError, setGlobalError] = useState("");

  function update(field: keyof CompanyFormData, value: unknown) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function validateStep(): boolean {
    const errs: Record<string, string> = {};
    if (step === 0) {
      if (!form.prenom.trim()) errs.prenom = "Requis";
      if (!form.nom.trim()) errs.nom = "Requis";
      if (!form.denomination.trim()) errs.denomination = "Requis";
      if (!/^\d{9}$/.test(form.siren.replace(/\s/g, "")))
        errs.siren = "9 chiffres requis";
      if (!/^\d{14}$/.test(form.siret.replace(/\s/g, "")))
        errs.siret = "14 chiffres requis";
    }
    if (step === 1) {
      if (!form.adresse_rue.trim()) errs.adresse_rue = "Requis";
      if (!/^\d{5}$/.test(form.adresse_code_postal.replace(/\s/g, "")))
        errs.adresse_code_postal = "5 chiffres requis";
      if (!form.adresse_ville.trim()) errs.adresse_ville = "Requis";
    }
    if (step === 2) {
      if (form.tva_applicable && !form.tva_numero.trim())
        errs.tva_numero = "Requis si assujetti à la TVA";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function next() {
    if (validateStep()) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function prev() {
    setStep((s) => Math.max(s - 1, 0));
  }

  async function handleSubmit() {
    setSaving(true);
    setGlobalError("");
    try {
      await saveCompany({
        ...form,
        siren: form.siren.replace(/\s/g, ""),
        siret: form.siret.replace(/\s/g, ""),
      });
      await setSetting("setup_completed", "true");
      navigate("/dashboard", { replace: true });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setGlobalError(msg);
      console.error("Erreur lors de la sauvegarde:", e);
    } finally {
      setSaving(false);
    }
  }

  function FieldError({ field }: { field: string }) {
    if (!errors[field]) return null;
    return <p className="mt-1 text-xs text-red-400">{errors[field]}</p>;
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 px-4">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10">
          <Shield className="h-6 w-6 text-blue-400" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-50">
          Cerbère
        </h1>
      </div>

      <p className="mb-6 text-sm text-zinc-400">
        Configurez votre entreprise pour commencer
      </p>

      {/* Stepper */}
      <div className="mb-8 flex items-center gap-2">
        {STEPS.map((s, i) => (
          <div key={s.id} className="flex items-center gap-2">
            <button
              onClick={() => i < step && setStep(i)}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium transition-all",
                i < step
                  ? "bg-blue-500 text-white cursor-pointer"
                  : i === step
                    ? "bg-blue-500/20 text-blue-400 ring-2 ring-blue-500/40"
                    : "bg-zinc-800 text-zinc-500",
              )}
            >
              {i < step ? <Check className="h-4 w-4" /> : i + 1}
            </button>
            {i < STEPS.length - 1 && (
              <div
                className={cn(
                  "h-px w-8",
                  i < step ? "bg-blue-500" : "bg-zinc-800",
                )}
              />
            )}
          </div>
        ))}
      </div>

      <Card className="w-full max-w-lg border-zinc-800 bg-zinc-900">
        <CardContent className="p-6">
          <h2 className="mb-6 text-lg font-semibold text-zinc-50">
            {STEPS[step].label}
          </h2>

          {/* Step 0: Identité */}
          {step === 0 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="prenom">Prénom *</Label>
                  <Input
                    id="prenom"
                    value={form.prenom}
                    onChange={(e) => update("prenom", e.target.value)}
                    placeholder="Jean"
                    className="mt-1.5 border-zinc-700 bg-zinc-800/50"
                  />
                  <FieldError field="prenom" />
                </div>
                <div>
                  <Label htmlFor="nom">Nom *</Label>
                  <Input
                    id="nom"
                    value={form.nom}
                    onChange={(e) => update("nom", e.target.value)}
                    placeholder="Dupont"
                    className="mt-1.5 border-zinc-700 bg-zinc-800/50"
                  />
                  <FieldError field="nom" />
                </div>
              </div>
              <div>
                <Label htmlFor="denomination">Dénomination de l'entreprise *</Label>
                <Input
                  id="denomination"
                  value={form.denomination}
                  onChange={(e) => update("denomination", e.target.value)}
                  placeholder="Dupont Consulting"
                  className="mt-1.5 border-zinc-700 bg-zinc-800/50"
                />
                <FieldError field="denomination" />
              </div>
              <div>
                <Label htmlFor="forme_juridique">Forme juridique</Label>
                <Select
                  value={form.forme_juridique}
                  onValueChange={(v) =>
                    update("forme_juridique", v as FormeJuridique)
                  }
                >
                  <SelectTrigger className="mt-1.5 border-zinc-700 bg-zinc-800/50">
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
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="siren">SIREN *</Label>
                  <Input
                    id="siren"
                    value={form.siren}
                    onChange={(e) => update("siren", e.target.value)}
                    placeholder="123 456 789"
                    maxLength={11}
                    className="mt-1.5 border-zinc-700 bg-zinc-800/50"
                  />
                  <FieldError field="siren" />
                </div>
                <div>
                  <Label htmlFor="siret">SIRET *</Label>
                  <Input
                    id="siret"
                    value={form.siret}
                    onChange={(e) => update("siret", e.target.value)}
                    placeholder="123 456 789 00001"
                    maxLength={17}
                    className="mt-1.5 border-zinc-700 bg-zinc-800/50"
                  />
                  <FieldError field="siret" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="telephone">Téléphone</Label>
                  <Input
                    id="telephone"
                    value={form.telephone}
                    onChange={(e) => update("telephone", e.target.value)}
                    placeholder="06 12 34 56 78"
                    className="mt-1.5 border-zinc-700 bg-zinc-800/50"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => update("email", e.target.value)}
                    placeholder="contact@exemple.fr"
                    className="mt-1.5 border-zinc-700 bg-zinc-800/50"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 1: Adresse */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="adresse_rue">Adresse *</Label>
                <Input
                  id="adresse_rue"
                  value={form.adresse_rue}
                  onChange={(e) => update("adresse_rue", e.target.value)}
                  placeholder="12 rue de la Paix"
                  className="mt-1.5 border-zinc-700 bg-zinc-800/50"
                />
                <FieldError field="adresse_rue" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="adresse_code_postal">Code postal *</Label>
                  <Input
                    id="adresse_code_postal"
                    value={form.adresse_code_postal}
                    onChange={(e) =>
                      update("adresse_code_postal", e.target.value)
                    }
                    placeholder="75001"
                    maxLength={5}
                    className="mt-1.5 border-zinc-700 bg-zinc-800/50"
                  />
                  <FieldError field="adresse_code_postal" />
                </div>
                <div>
                  <Label htmlFor="adresse_ville">Ville *</Label>
                  <Input
                    id="adresse_ville"
                    value={form.adresse_ville}
                    onChange={(e) => update("adresse_ville", e.target.value)}
                    placeholder="Paris"
                    className="mt-1.5 border-zinc-700 bg-zinc-800/50"
                  />
                  <FieldError field="adresse_ville" />
                </div>
              </div>
              <div>
                <Label htmlFor="site_web">Site web</Label>
                <Input
                  id="site_web"
                  value={form.site_web}
                  onChange={(e) => update("site_web", e.target.value)}
                  placeholder="https://www.exemple.fr"
                  className="mt-1.5 border-zinc-700 bg-zinc-800/50"
                />
              </div>
            </div>
          )}

          {/* Step 2: Fiscalité */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <Label>Régime de TVA</Label>
                <div className="mt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={() => update("tva_applicable", false)}
                    className={cn(
                      "flex-1 rounded-lg border px-4 py-3 text-left text-sm transition-all",
                      !form.tva_applicable
                        ? "border-blue-500/50 bg-blue-500/10 text-blue-300"
                        : "border-zinc-700 bg-zinc-800/30 text-zinc-400 hover:border-zinc-600",
                    )}
                  >
                    <span className="font-medium">Franchise en base</span>
                    <br />
                    <span className="text-xs opacity-70">
                      Art. 293 B du CGI
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => update("tva_applicable", true)}
                    className={cn(
                      "flex-1 rounded-lg border px-4 py-3 text-left text-sm transition-all",
                      form.tva_applicable
                        ? "border-blue-500/50 bg-blue-500/10 text-blue-300"
                        : "border-zinc-700 bg-zinc-800/30 text-zinc-400 hover:border-zinc-600",
                    )}
                  >
                    <span className="font-medium">Assujetti à la TVA</span>
                    <br />
                    <span className="text-xs opacity-70">
                      Collecte et reverse la TVA
                    </span>
                  </button>
                </div>
              </div>
              {form.tva_applicable && (
                <div>
                  <Label htmlFor="tva_numero">
                    N° TVA intracommunautaire *
                  </Label>
                  <Input
                    id="tva_numero"
                    value={form.tva_numero}
                    onChange={(e) => update("tva_numero", e.target.value)}
                    placeholder="FR 12 123456789"
                    className="mt-1.5 border-zinc-700 bg-zinc-800/50"
                  />
                  <FieldError field="tva_numero" />
                </div>
              )}
              <div>
                <Label htmlFor="delai_paiement_jours">
                  Délai de paiement par défaut (jours)
                </Label>
                <Input
                  id="delai_paiement_jours"
                  type="number"
                  value={form.delai_paiement_jours}
                  onChange={(e) =>
                    update("delai_paiement_jours", parseInt(e.target.value) || 30)
                  }
                  className="mt-1.5 w-32 border-zinc-700 bg-zinc-800/50"
                />
              </div>
              <div>
                <Label htmlFor="conditions_escompte">
                  Conditions d'escompte
                </Label>
                <Input
                  id="conditions_escompte"
                  value={form.conditions_escompte}
                  onChange={(e) =>
                    update("conditions_escompte", e.target.value)
                  }
                  className="mt-1.5 border-zinc-700 bg-zinc-800/50"
                />
              </div>
            </div>
          )}

          {/* Step 3: Banque */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="iban">IBAN</Label>
                <Input
                  id="iban"
                  value={form.iban}
                  onChange={(e) => update("iban", e.target.value)}
                  placeholder="FR76 1234 5678 9012 3456 7890 123"
                  className="mt-1.5 border-zinc-700 bg-zinc-800/50 font-mono"
                />
              </div>
              <div>
                <Label htmlFor="bic">BIC</Label>
                <Input
                  id="bic"
                  value={form.bic}
                  onChange={(e) => update("bic", e.target.value)}
                  placeholder="BNPAFRPP"
                  className="mt-1.5 border-zinc-700 bg-zinc-800/50 font-mono"
                />
              </div>
              <div>
                <Label htmlFor="banque_nom">Nom de la banque</Label>
                <Input
                  id="banque_nom"
                  value={form.banque_nom}
                  onChange={(e) => update("banque_nom", e.target.value)}
                  placeholder="BNP Paribas"
                  className="mt-1.5 border-zinc-700 bg-zinc-800/50"
                />
              </div>
            </div>
          )}

          {/* Step 4: Récapitulatif */}
          {step === 4 && (
            <div className="space-y-4 text-sm">
              <div className="rounded-lg border border-zinc-800 bg-zinc-800/30 p-4">
                <h3 className="mb-2 font-medium text-zinc-300">Identité</h3>
                <p className="text-zinc-400">
                  {form.prenom} {form.nom}
                </p>
                <p className="text-zinc-400">
                  {form.denomination} ({form.forme_juridique})
                </p>
                <p className="text-zinc-500">
                  SIREN: {form.siren} — SIRET: {form.siret}
                </p>
              </div>
              <div className="rounded-lg border border-zinc-800 bg-zinc-800/30 p-4">
                <h3 className="mb-2 font-medium text-zinc-300">Adresse</h3>
                <p className="text-zinc-400">{form.adresse_rue}</p>
                <p className="text-zinc-400">
                  {form.adresse_code_postal} {form.adresse_ville}
                </p>
              </div>
              <div className="rounded-lg border border-zinc-800 bg-zinc-800/30 p-4">
                <h3 className="mb-2 font-medium text-zinc-300">Fiscalité</h3>
                <p className="text-zinc-400">
                  {form.tva_applicable
                    ? `Assujetti — ${form.tva_numero}`
                    : "Franchise en base de TVA (art. 293 B CGI)"}
                </p>
                <p className="text-zinc-500">
                  Délai de paiement: {form.delai_paiement_jours} jours
                </p>
              </div>
              {(form.iban || form.bic) && (
                <div className="rounded-lg border border-zinc-800 bg-zinc-800/30 p-4">
                  <h3 className="mb-2 font-medium text-zinc-300">Banque</h3>
                  {form.banque_nom && (
                    <p className="text-zinc-400">{form.banque_nom}</p>
                  )}
                  {form.iban && (
                    <p className="font-mono text-zinc-500">
                      IBAN: {form.iban}
                    </p>
                  )}
                  {form.bic && (
                    <p className="font-mono text-zinc-500">BIC: {form.bic}</p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Error display */}
          {globalError && (
            <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
              {globalError}
            </div>
          )}

          {/* Navigation */}
          <div className="mt-8 flex justify-between">
            <Button
              variant="outline"
              onClick={prev}
              disabled={step === 0}
              className="border-zinc-700"
            >
              <ChevronLeft className="mr-1 h-4 w-4" />
              Précédent
            </Button>
            {step < STEPS.length - 1 ? (
              <Button onClick={next}>
                Suivant
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={handleSubmit} disabled={saving}>
                {saving ? "Enregistrement..." : "Terminer la configuration"}
                <Check className="ml-1 h-4 w-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

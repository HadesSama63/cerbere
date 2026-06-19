import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Building2,
  User,
  Mail,
  Phone,
  MapPin,
  Pencil,
  ArrowLeft,
  Cloud,
  CheckCircle,
} from "lucide-react";
import { formatSiren, formatSiret } from "@/lib/formatters";
import { syncClientToAbby } from "@/services/abbyService";
import type { Client } from "@/types";

interface ClientDetailProps {
  client: Client;
  onEdit: () => void;
  onBack: () => void;
}

export function ClientDetail({ client, onEdit, onBack }: ClientDetailProps) {
  const [abbySyncing, setAbbySyncing] = useState(false);
  const [abbySynced, setAbbySynced] = useState(false);

  async function handleSyncAbby() {
    setAbbySyncing(true);
    try {
      await syncClientToAbby(client);
      setAbbySynced(true);
      setTimeout(() => setAbbySynced(false), 3000);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erreur sync Abby");
    } finally {
      setAbbySyncing(false);
    }
  }

  const isPro = client.type_client === "professionnel";
  const displayName = isPro
    ? client.raison_sociale
    : `${client.prenom} ${client.nom}`;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          className="text-zinc-400 hover:text-zinc-200"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-semibold text-zinc-50">
              {displayName}
            </h2>
            <Badge
              variant="outline"
              className={
                isPro
                  ? "border-transparent bg-violet-400/10 text-violet-400"
                  : "border-transparent bg-blue-400/10 text-blue-400"
              }
            >
              {isPro ? "Professionnel" : "Particulier"}
            </Badge>
          </div>
        </div>
        <Button
          variant="outline"
          className="border-zinc-700"
          onClick={handleSyncAbby}
          disabled={abbySyncing}
        >
          {abbySynced ? (
            <CheckCircle className="mr-2 h-4 w-4 text-emerald-400" />
          ) : (
            <Cloud className="mr-2 h-4 w-4" />
          )}
          {abbySyncing ? "Envoi..." : abbySynced ? "Envoyé !" : "Envoyer vers Abby"}
        </Button>
        <Button variant="secondary" onClick={onEdit}>
          <Pencil className="mr-2 h-4 w-4" />
          Modifier
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="border-zinc-800 bg-zinc-900">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-zinc-400">
              {isPro ? (
                <Building2 className="h-4 w-4" />
              ) : (
                <User className="h-4 w-4" />
              )}
              Informations
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {isPro && (
              <>
                <div>
                  <span className="text-zinc-500">Raison sociale</span>
                  <p className="text-zinc-200">{client.raison_sociale}</p>
                </div>
                {client.siren && (
                  <div>
                    <span className="text-zinc-500">SIREN</span>
                    <p className="font-mono text-zinc-200">
                      {formatSiren(client.siren)}
                    </p>
                  </div>
                )}
                {client.siret && (
                  <div>
                    <span className="text-zinc-500">SIRET</span>
                    <p className="font-mono text-zinc-200">
                      {formatSiret(client.siret)}
                    </p>
                  </div>
                )}
                {client.tva_numero && (
                  <div>
                    <span className="text-zinc-500">
                      TVA intracommunautaire
                    </span>
                    <p className="font-mono text-zinc-200">
                      {client.tva_numero}
                    </p>
                  </div>
                )}
                {(client.prenom || client.nom) && (
                  <>
                    <Separator className="bg-zinc-800" />
                    <div>
                      <span className="text-zinc-500">Contact</span>
                      <p className="text-zinc-200">
                        {client.prenom} {client.nom}
                      </p>
                    </div>
                  </>
                )}
              </>
            )}
            {!isPro && (
              <div>
                <span className="text-zinc-500">Nom complet</span>
                <p className="text-zinc-200">
                  {client.prenom} {client.nom}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-zinc-800 bg-zinc-900">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-zinc-400">
              <MapPin className="h-4 w-4" />
              Coordonnées
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {client.adresse_rue && (
              <div>
                <span className="text-zinc-500">Adresse</span>
                <p className="text-zinc-200">{client.adresse_rue}</p>
                <p className="text-zinc-200">
                  {client.adresse_code_postal} {client.adresse_ville}
                </p>
              </div>
            )}
            {client.email && (
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-zinc-500" />
                <span className="text-zinc-200">{client.email}</span>
              </div>
            )}
            {client.telephone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-zinc-500" />
                <span className="text-zinc-200">{client.telephone}</span>
              </div>
            )}
            {!client.adresse_rue &&
              !client.email &&
              !client.telephone && (
                <p className="text-zinc-500">Aucune coordonnée renseignée.</p>
              )}
          </CardContent>
        </Card>
      </div>

      {client.notes && (
        <Card className="border-zinc-800 bg-zinc-900">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-zinc-400">
              Notes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm text-zinc-300">
              {client.notes}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Search, User, Building2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { getClients } from "@/services/clientService";
import type { Client } from "@/types";

interface ClientSelectProps {
  value: number | null;
  onChange: (clientId: number, client: Client) => void;
}

export function ClientSelect({ value, onChange }: ClientSelectProps) {
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Client | null>(null);

  useEffect(() => {
    getClients({ is_active: true }).then(setClients);
  }, []);

  useEffect(() => {
    if (value && clients.length > 0) {
      const found = clients.find((c) => c.id === value);
      if (found) setSelected(found);
    }
  }, [value, clients]);

  function getDisplayName(client: Client): string {
    if (client.type_client === "professionnel" && client.raison_sociale) {
      return client.raison_sociale;
    }
    return `${client.prenom} ${client.nom}`.trim();
  }

  const filtered = search
    ? clients.filter((c) => {
        const name = getDisplayName(c).toLowerCase();
        const email = (c.email || "").toLowerCase();
        const q = search.toLowerCase();
        return name.includes(q) || email.includes(q);
      })
    : clients;

  if (selected && !open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-3 rounded-lg border border-zinc-700 bg-zinc-800/50 px-3 py-2.5 text-left text-sm transition-colors hover:border-zinc-600"
      >
        {selected.type_client === "professionnel" ? (
          <Building2 className="h-4 w-4 shrink-0 text-violet-400" />
        ) : (
          <User className="h-4 w-4 shrink-0 text-blue-400" />
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-zinc-200">
            {getDisplayName(selected)}
          </p>
          {selected.email && (
            <p className="truncate text-xs text-zinc-500">{selected.email}</p>
          )}
        </div>
      </button>
    );
  }

  return (
    <div className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
        <Input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Rechercher un client..."
          className="border-zinc-700 bg-zinc-800/50 pl-9"
          autoFocus={open}
        />
      </div>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute z-20 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-zinc-700 bg-zinc-800 shadow-lg">
            {filtered.length === 0 && (
              <p className="px-3 py-4 text-center text-sm text-zinc-500">
                Aucun client trouvé.
              </p>
            )}
            {filtered.map((client) => (
              <button
                key={client.id}
                type="button"
                className={cn(
                  "flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm transition-colors hover:bg-zinc-700/50",
                  value === client.id && "bg-zinc-700/30",
                )}
                onClick={() => {
                  setSelected(client);
                  onChange(client.id, client);
                  setSearch("");
                  setOpen(false);
                }}
              >
                {client.type_client === "professionnel" ? (
                  <Building2 className="h-4 w-4 shrink-0 text-violet-400" />
                ) : (
                  <User className="h-4 w-4 shrink-0 text-blue-400" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-zinc-200">
                    {getDisplayName(client)}
                  </p>
                  {client.adresse_ville && (
                    <p className="truncate text-xs text-zinc-500">
                      {client.adresse_ville}
                      {client.email ? ` — ${client.email}` : ""}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

import { useState } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { ClientList } from "@/components/clients/ClientList";
import { ClientForm } from "@/components/clients/ClientForm";
import { ClientDetail } from "@/components/clients/ClientDetail";
import { Button } from "@/components/ui/button";
import { Users, Plus } from "lucide-react";
import { useClientStore } from "@/stores/useClientStore";
import type { Client } from "@/types";

type View = "list" | "detail";

export function ClientsPage() {
  const { clients, addClient, editClient, removeClient } = useClientStore();
  const [view, setView] = useState<View>("list");
  const [formOpen, setFormOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [viewingClient, setViewingClient] = useState<Client | null>(null);
  const [deletingClient, setDeletingClient] = useState<Client | null>(null);

  function handleNew() {
    setEditingClient(null);
    setFormOpen(true);
  }

  function handleEdit(client: Client) {
    setEditingClient(client);
    setFormOpen(true);
  }

  function handleView(client: Client) {
    setViewingClient(client);
    setView("detail");
  }

  async function handleDelete() {
    if (!deletingClient) return;
    await removeClient(deletingClient.id);
    if (viewingClient?.id === deletingClient.id) {
      setView("list");
      setViewingClient(null);
    }
    setDeletingClient(null);
  }

  if (view === "detail" && viewingClient) {
    return (
      <div className="space-y-6">
        <PageHeader title="Clients" />
        <ClientDetail
          client={viewingClient}
          onEdit={() => handleEdit(viewingClient)}
          onBack={() => {
            setView("list");
            setViewingClient(null);
          }}
        />
        <ClientForm
          open={formOpen}
          onOpenChange={setFormOpen}
          client={editingClient}
          onSubmit={async (data) => {
            if (editingClient) {
              await editClient(editingClient.id, data);
              const updated = useClientStore
                .getState()
                .clients.find((c) => c.id === editingClient.id);
              if (updated) setViewingClient(updated);
            } else {
              await addClient(data);
            }
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Clients"
        description="Gérez vos clients particuliers et professionnels"
        action={
          <Button onClick={handleNew}>
            <Plus className="mr-2 h-4 w-4" />
            Nouveau client
          </Button>
        }
      />

      {clients.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Aucun client"
          description="Commencez par ajouter votre premier client."
          action={
            <Button onClick={handleNew}>
              <Plus className="mr-2 h-4 w-4" />
              Ajouter un client
            </Button>
          }
        />
      ) : (
        <ClientList
          onEdit={handleEdit}
          onView={handleView}
          onDelete={setDeletingClient}
        />
      )}

      <ClientForm
        open={formOpen}
        onOpenChange={setFormOpen}
        client={editingClient}
        onSubmit={async (data) => {
          if (editingClient) {
            await editClient(editingClient.id, data);
          } else {
            await addClient(data);
          }
        }}
      />

      <ConfirmDialog
        open={!!deletingClient}
        onOpenChange={(open) => !open && setDeletingClient(null)}
        title="Supprimer le client"
        description={`Êtes-vous sûr de vouloir supprimer ce client ? ${deletingClient ? "S'il est lié à des devis ou factures, il sera désactivé au lieu d'être supprimé." : ""}`}
        confirmLabel="Supprimer"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  );
}

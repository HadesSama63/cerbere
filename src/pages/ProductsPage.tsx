import { useState } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { ProductList } from "@/components/products/ProductList";
import { ProductForm } from "@/components/products/ProductForm";
import { Button } from "@/components/ui/button";
import { Package, Plus } from "lucide-react";
import { useProductStore } from "@/stores/useProductStore";
import type { Product } from "@/types";

export function ProductsPage() {
  const { products, addProduct, editProduct, removeProduct } =
    useProductStore();
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);

  function handleNew() {
    setEditingProduct(null);
    setFormOpen(true);
  }

  function handleEdit(product: Product) {
    setEditingProduct(product);
    setFormOpen(true);
  }

  async function handleDelete() {
    if (!deletingProduct) return;
    await removeProduct(deletingProduct.id);
    setDeletingProduct(null);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Produits & Services"
        description="Gérez votre catalogue de produits et services"
        action={
          <Button onClick={handleNew}>
            <Plus className="mr-2 h-4 w-4" />
            Nouveau produit
          </Button>
        }
      />

      {products.length === 0 ? (
        <EmptyState
          icon={Package}
          title="Aucun produit"
          description="Ajoutez vos produits et services pour les utiliser dans vos devis et factures."
          action={
            <Button onClick={handleNew}>
              <Plus className="mr-2 h-4 w-4" />
              Ajouter un produit
            </Button>
          }
        />
      ) : (
        <ProductList onEdit={handleEdit} onDelete={setDeletingProduct} />
      )}

      <ProductForm
        open={formOpen}
        onOpenChange={setFormOpen}
        product={editingProduct}
        onSubmit={async (data) => {
          if (editingProduct) {
            await editProduct(editingProduct.id, data);
          } else {
            await addProduct(data);
          }
        }}
      />

      <ConfirmDialog
        open={!!deletingProduct}
        onOpenChange={(open) => !open && setDeletingProduct(null)}
        title="Supprimer le produit"
        description={`Êtes-vous sûr de vouloir supprimer "${deletingProduct?.nom}" ? S'il est utilisé dans des devis ou factures, il sera désactivé.`}
        confirmLabel="Supprimer"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  );
}

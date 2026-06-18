import { create } from "zustand";
import type { Product, ProductFormData } from "@/types";
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleProductActive,
  type ProductFilters,
} from "@/services/productService";

interface ProductStore {
  products: Product[];
  loading: boolean;
  filters: ProductFilters;
  setFilters: (filters: ProductFilters) => void;
  fetchProducts: () => Promise<void>;
  addProduct: (data: ProductFormData) => Promise<number>;
  editProduct: (id: number, data: ProductFormData) => Promise<void>;
  removeProduct: (id: number) => Promise<void>;
  toggleActive: (id: number) => Promise<void>;
}

export const useProductStore = create<ProductStore>((set, get) => ({
  products: [],
  loading: false,
  filters: { is_active: true },

  setFilters(filters) {
    set({ filters: { ...get().filters, ...filters } });
    get().fetchProducts();
  },

  async fetchProducts() {
    set({ loading: true });
    try {
      const products = await getProducts(get().filters);
      set({ products });
    } finally {
      set({ loading: false });
    }
  },

  async addProduct(data) {
    const id = await createProduct(data);
    await get().fetchProducts();
    return id;
  },

  async editProduct(id, data) {
    await updateProduct(id, data);
    await get().fetchProducts();
  },

  async removeProduct(id) {
    await deleteProduct(id);
    await get().fetchProducts();
  },

  async toggleActive(id) {
    await toggleProductActive(id);
    await get().fetchProducts();
  },
}));

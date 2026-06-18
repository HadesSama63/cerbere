import { create } from "zustand";
import type { Client, ClientFormData } from "@/types";
import {
  getClients,
  createClient,
  updateClient,
  deleteClient,
  type ClientFilters,
} from "@/services/clientService";

interface ClientStore {
  clients: Client[];
  loading: boolean;
  filters: ClientFilters;
  setFilters: (filters: ClientFilters) => void;
  fetchClients: () => Promise<void>;
  addClient: (data: ClientFormData) => Promise<number>;
  editClient: (id: number, data: ClientFormData) => Promise<void>;
  removeClient: (id: number) => Promise<void>;
}

export const useClientStore = create<ClientStore>((set, get) => ({
  clients: [],
  loading: false,
  filters: { is_active: true },

  setFilters(filters) {
    set({ filters: { ...get().filters, ...filters } });
    get().fetchClients();
  },

  async fetchClients() {
    set({ loading: true });
    try {
      const clients = await getClients(get().filters);
      set({ clients });
    } finally {
      set({ loading: false });
    }
  },

  async addClient(data) {
    const id = await createClient(data);
    await get().fetchClients();
    return id;
  },

  async editClient(id, data) {
    await updateClient(id, data);
    await get().fetchClients();
  },

  async removeClient(id) {
    await deleteClient(id);
    await get().fetchClients();
  },
}));

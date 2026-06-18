import { create } from "zustand";
import type { Invoice } from "@/types";
import {
  getInvoices,
  createInvoice,
  updateInvoice,
  sendInvoice,
  cancelInvoice,
  createInvoiceFromQuote,
  type InvoiceFilters,
  type CreateInvoiceData,
} from "@/services/invoiceService";

interface InvoiceStore {
  invoices: (Invoice & { client_nom: string })[];
  loading: boolean;
  filters: InvoiceFilters;
  setFilters: (filters: InvoiceFilters) => void;
  fetchInvoices: () => Promise<void>;
  addInvoice: (data: CreateInvoiceData) => Promise<number>;
  editInvoice: (id: number, data: CreateInvoiceData) => Promise<void>;
  send: (id: number) => Promise<void>;
  cancel: (id: number) => Promise<void>;
  createFromQuote: (quoteId: number) => Promise<number>;
}

export const useInvoiceStore = create<InvoiceStore>((set, get) => ({
  invoices: [],
  loading: false,
  filters: {},

  setFilters(filters) {
    set({ filters: { ...get().filters, ...filters } });
    get().fetchInvoices();
  },

  async fetchInvoices() {
    set({ loading: true });
    try {
      const invoices = await getInvoices(get().filters);
      set({ invoices });
    } finally {
      set({ loading: false });
    }
  },

  async addInvoice(data) {
    const id = await createInvoice(data);
    await get().fetchInvoices();
    return id;
  },

  async editInvoice(id, data) {
    await updateInvoice(id, data);
    await get().fetchInvoices();
  },

  async send(id) {
    await sendInvoice(id);
    await get().fetchInvoices();
  },

  async cancel(id) {
    await cancelInvoice(id);
    await get().fetchInvoices();
  },

  async createFromQuote(quoteId) {
    const id = await createInvoiceFromQuote(quoteId);
    await get().fetchInvoices();
    return id;
  },
}));

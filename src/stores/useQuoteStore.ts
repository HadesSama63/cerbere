import { create } from "zustand";
import type { Quote, QuoteStatus } from "@/types";
import {
  getQuotes,
  createQuote,
  updateQuote,
  updateQuoteStatus,
  deleteQuote,
  duplicateQuote,
  type QuoteFilters,
  type CreateQuoteData,
} from "@/services/quoteService";

interface QuoteStore {
  quotes: (Quote & { client_nom: string })[];
  loading: boolean;
  filters: QuoteFilters;
  setFilters: (filters: QuoteFilters) => void;
  fetchQuotes: () => Promise<void>;
  addQuote: (data: CreateQuoteData) => Promise<number>;
  editQuote: (id: number, data: CreateQuoteData) => Promise<void>;
  changeStatus: (id: number, statut: QuoteStatus) => Promise<void>;
  removeQuote: (id: number) => Promise<void>;
  duplicate: (id: number) => Promise<number>;
}

export const useQuoteStore = create<QuoteStore>((set, get) => ({
  quotes: [],
  loading: false,
  filters: {},

  setFilters(filters) {
    set({ filters: { ...get().filters, ...filters } });
    get().fetchQuotes();
  },

  async fetchQuotes() {
    set({ loading: true });
    try {
      const quotes = await getQuotes(get().filters);
      set({ quotes });
    } finally {
      set({ loading: false });
    }
  },

  async addQuote(data) {
    const id = await createQuote(data);
    await get().fetchQuotes();
    return id;
  },

  async editQuote(id, data) {
    await updateQuote(id, data);
    await get().fetchQuotes();
  },

  async changeStatus(id, statut) {
    await updateQuoteStatus(id, statut);
    await get().fetchQuotes();
  },

  async removeQuote(id) {
    await deleteQuote(id);
    await get().fetchQuotes();
  },

  async duplicate(id) {
    const newId = await duplicateQuote(id);
    await get().fetchQuotes();
    return newId;
  },
}));

import { create } from 'zustand';
import { listsApi } from '../api/client';
import type { List } from '../types';

interface ListState {
  lists: List[];
  selectedListId: number | 'all' | 'inbox';
  loading: boolean;
  fetchLists: () => Promise<void>;
  createList: (name: string, color?: string) => Promise<void>;
  updateList: (id: number, data: Record<string, unknown>) => Promise<void>;
  deleteList: (id: number) => Promise<void>;
  reorderLists: (ids: number[]) => Promise<void>;
  setSelectedListId: (id: number | 'all' | 'inbox') => void;
}

export const useListStore = create<ListState>((set, get) => ({
  lists: [],
  selectedListId: 'all',
  loading: false,

  fetchLists: async () => {
    set({ loading: true });
    try {
      const lists = await listsApi.getAll();
      set({ lists });
    } finally {
      set({ loading: false });
    }
  },

  createList: async (name, color) => {
    await listsApi.create({ name, color });
    await get().fetchLists();
  },

  updateList: async (id, data) => {
    await listsApi.update(id, data);
    await get().fetchLists();
  },

  deleteList: async (id) => {
    await listsApi.delete(id);
    if (get().selectedListId === id) {
      set({ selectedListId: 'all' });
    }
    await get().fetchLists();
  },

  reorderLists: async (ids) => {
    await listsApi.reorder(ids);
    await get().fetchLists();
  },

  setSelectedListId: (id) => set({ selectedListId: id }),
}));

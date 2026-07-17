import { create } from 'zustand';
import { tasksApi } from '../api/client';
import type { Task } from '../types';

interface TaskState {
  tasks: Task[];
  loading: boolean;
  fetchTasks: (params?: Record<string, string>) => Promise<void>;
  createTask: (data: {
    title: string;
    description?: string;
    priority?: number;
    due_date?: string | null;
    due_time?: string | null;
    list_id?: number | null;
  }) => Promise<void>;
  updateTask: (id: number, data: Record<string, unknown>) => Promise<void>;
  toggleTask: (id: number) => Promise<void>;
  deleteTask: (id: number) => Promise<void>;
  reorderTasks: (ids: number[], list_id?: number | null) => Promise<void>;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  loading: false,

  fetchTasks: async (params) => {
    set({ loading: true });
    try {
      const tasks = await tasksApi.getAll(params);
      set({ tasks });
    } finally {
      set({ loading: false });
    }
  },

  createTask: async (data) => {
    await tasksApi.create(data);
    // Re-fetch with current filters
    await get().fetchTasks();
  },

  updateTask: async (id, data) => {
    await tasksApi.update(id, data);
    await get().fetchTasks();
  },

  toggleTask: async (id) => {
    await tasksApi.toggle(id);
    await get().fetchTasks();
  },

  deleteTask: async (id) => {
    await tasksApi.delete(id);
    await get().fetchTasks();
  },

  reorderTasks: async (ids, list_id) => {
    await tasksApi.reorder(ids, list_id);
    await get().fetchTasks();
  },
}));

export interface List {
  id: number;
  name: string;
  color: string;
  sort_order: number;
  task_count?: number;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  completed: number;
  priority: number;
  due_date: string | null;
  due_time: string | null;
  list_id: number | null;
  parent_id: number | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
  subtasks?: Task[];
}

export type PriorityLevel = 0 | 1 | 2 | 3;

export const PRIORITY_MAP: Record<number, { label: string; color: string }> = {
  0: { label: '无优先级', color: 'text-gray-400' },
  1: { label: '低', color: 'text-blue-500' },
  2: { label: '中', color: 'text-orange-500' },
  3: { label: '高', color: 'text-red-500' },
};

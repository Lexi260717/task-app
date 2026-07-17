export interface List {
  id: number;
  name: string;
  color: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  completed: number; // 0 or 1
  priority: number;  // 0=none, 1=low, 2=medium, 3=high
  due_date: string | null;
  due_time: string | null;
  list_id: number | null;
  parent_id: number | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CreateListDTO {
  name: string;
  color?: string;
}

export interface UpdateListDTO {
  name?: string;
  color?: string;
  sort_order?: number;
}

export interface CreateTaskDTO {
  title: string;
  description?: string;
  priority?: number;
  due_date?: string | null;
  due_time?: string | null;
  list_id?: number | null;
}

export interface UpdateTaskDTO {
  title?: string;
  description?: string;
  completed?: number;
  priority?: number;
  due_date?: string | null;
  due_time?: string | null;
  list_id?: number | null;
  sort_order?: number;
}

export interface ReorderDTO {
  ids: number[];
}

export interface TaskQuery {
  listId?: string;
  status?: string;   // 'completed' | 'active' | 'all'
  date?: string;      // ISO date string
}

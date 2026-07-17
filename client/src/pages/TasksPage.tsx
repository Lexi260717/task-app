import { useEffect, useCallback } from 'react';
import { useTaskStore } from '../stores/taskStore';
import { useListStore } from '../stores/listStore';
import Sidebar from '../components/layout/Sidebar';
import TaskItem from '../components/task/TaskItem';
import TaskForm from '../components/task/TaskForm';
import { ListTodo, CheckCircle2, Clock } from 'lucide-react';

export default function TasksPage() {
  const { tasks, loading, fetchTasks } = useTaskStore();
  const { selectedListId, fetchLists, lists } = useListStore();

  const loadData = useCallback(() => {
    const params: Record<string, string> = {};
    if (selectedListId !== 'all') {
      params.listId = String(selectedListId);
    }
    fetchTasks(params);
    fetchLists();
  }, [selectedListId, fetchTasks, fetchLists]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Stats
  const activeTasks = tasks.filter((t) => t.completed === 0);
  const completedTasks = tasks.filter((t) => t.completed === 1);

  const currentListLabel =
    selectedListId === 'all'
      ? '全部任务'
      : selectedListId === 'inbox'
        ? '收集箱'
        : lists.find((l) => l.id === selectedListId)?.name || '任务';

  return (
    <div className="flex h-full">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 bg-white">
          <h2 className="text-lg font-semibold text-gray-800">
            {currentListLabel}
          </h2>
          <div className="flex items-center gap-4 mt-1 text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <Clock size={12} />
              {activeTasks.length} 个待完成
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle2 size={12} />
              {completedTasks.length} 个已完成
            </span>
          </div>
        </div>

        {/* Task Form */}
        <TaskForm />

        {/* Task List */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-20 text-gray-400">
              <ListTodo size={24} className="animate-pulse" />
            </div>
          ) : tasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
              <ListTodo size={48} className="mb-3 opacity-30" />
              <p className="text-sm">暂无任务</p>
              <p className="text-xs mt-1">在上方输入框添加新任务</p>
            </div>
          ) : (
            <div>
              {/* Active tasks */}
              {activeTasks.map((task) => (
                <TaskItem key={task.id} task={task} />
              ))}
              {/* Completed tasks */}
              {completedTasks.length > 0 && (
                <div className="border-t border-gray-200">
                  <p className="px-4 py-2 text-xs text-gray-400 bg-gray-50">
                    已完成 ({completedTasks.length})
                  </p>
                  {completedTasks.map((task) => (
                    <TaskItem key={task.id} task={task} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

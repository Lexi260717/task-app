import { useState } from 'react';
import { format, isToday, isTomorrow, isPast, parseISO } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { Circle, CheckCircle2, Trash2, Calendar, Flag } from 'lucide-react';
import { useTaskStore } from '../../stores/taskStore';
import { useListStore } from '../../stores/listStore';
import { PRIORITY_MAP } from '../../types';
import type { Task } from '../../types';
import TaskEditPanel from './TaskEditPanel';

interface TaskItemProps {
  task: Task;
}

export default function TaskItem({ task }: TaskItemProps) {
  const { toggleTask, deleteTask } = useTaskStore();
  const { lists } = useListStore();
  const [showEdit, setShowEdit] = useState(false);
  const isCompleted = task.completed === 1;

  // Format due date
  const dueDate = task.due_date ? parseISO(task.due_date) : null;
  const dueDateStr = dueDate
    ? isToday(dueDate)
      ? `今天${task.due_time ? ' ' + task.due_time : ''}`
      : isTomorrow(dueDate)
        ? `明天${task.due_time ? ' ' + task.due_time : ''}`
        : format(dueDate, 'M月d日', { locale: zhCN })
    : null;

  const isOverdue = dueDate && isPast(dueDate) && !isToday(dueDate) && !isCompleted;

  // List color
  const list = task.list_id ? lists.find((l) => l.id === task.list_id) : null;

  return (
    <>
      <div
        onClick={() => setShowEdit(true)}
        className={`group flex items-center gap-3 px-4 py-3 border-b border-gray-100 cursor-pointer transition-colors hover:bg-gray-50 ${
          isCompleted ? 'opacity-60' : ''
        }`}
      >
        {/* Checkbox */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleTask(task.id);
          }}
          className="flex-shrink-0 transition-colors"
        >
          {isCompleted ? (
            <CheckCircle2 size={20} className="text-green-500" />
          ) : (
            <Circle size={20} className="text-gray-300 hover:text-blue-500" />
          )}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p
            className={`text-sm truncate ${
              isCompleted
                ? 'text-gray-400 line-through'
                : 'text-gray-800'
            }`}
          >
            {task.title}
          </p>
          <div className="flex items-center gap-2 mt-0.5">
            {list && (
              <span className="flex items-center gap-1 text-xs text-gray-400">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: list.color }}
                />
                {list.name}
              </span>
            )}
            {dueDateStr && (
              <span
                className={`flex items-center gap-0.5 text-xs ${
                  isOverdue ? 'text-red-500 font-medium' : 'text-gray-400'
                }`}
              >
                <Calendar size={10} />
                {dueDateStr}
              </span>
            )}
            {task.priority > 0 && (
              <span className={`text-xs ${PRIORITY_MAP[task.priority]?.color}`}>
                <Flag size={10} className="inline mr-0.5" />
                {PRIORITY_MAP[task.priority]?.label}
              </span>
            )}
          </div>
        </div>

        {/* Delete */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (confirm('确定删除这个任务？')) {
              deleteTask(task.id);
            }
          }}
          className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all p-1"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {/* Edit Panel (Slide-in / Modal) */}
      {showEdit && (
        <TaskEditPanel task={task} onClose={() => setShowEdit(false)} />
      )}
    </>
  );
}
